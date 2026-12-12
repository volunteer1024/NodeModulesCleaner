use crate::i18n::{t, Reason};
use crate::models::{NodeModulesEntry, ScanEvent, ScanOptions, SkippedSample};
use crate::paths::{
    self, home_dir, is_private_directory, is_system_path, open_absolute_dir, open_dir_at,
    DirEntries,
};
use std::collections::HashSet;
use std::ffi::{CStr, OsStr};
use std::io;
use std::mem::MaybeUninit;
use std::os::fd::{AsFd, AsRawFd, BorrowedFd, OwnedFd};
use std::os::unix::ffi::OsStrExt;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering::Relaxed};
use std::sync::mpsc::{self, Receiver, RecvTimeoutError, SyncSender};
use std::sync::{Condvar, Mutex};
use std::thread;
use std::time::{Duration, Instant};

const BATCH_SIZE: usize = 20;
const REPORT_INTERVAL: Duration = Duration::from_millis(60);
const SAMPLE_LIMIT: u64 = 8;

pub fn scan(
    options: ScanOptions,
    cancel: &AtomicBool,
    emit: impl Fn(ScanEvent) + Sync,
) -> Result<(), String> {
    scan_with_home(options, home_dir().as_deref(), cancel, emit)
}

fn scan_with_home(
    options: ScanOptions,
    home: Option<&Path>,
    cancel: &AtomicBool,
    emit: impl Fn(ScanEvent),
) -> Result<(), String> {
    let started = Instant::now();
    let counters = Counters::default();
    let home_path = home.and_then(|home| {
        let input = home.to_str()?;
        paths::scan_root(input, None).ok()
    });
    let mut rules = Rules {
        home_library: home_path.as_ref().map(|path| path.join("Library")),
        include_library: options.include_library,
        include_tool_caches: options.include_tool_caches,
        include_hidden: options.include_hidden,
        explicit_branches: HashSet::new(),
    };
    let mut roots = Vec::new();
    for source in &options.roots {
        if cancel.load(Relaxed) {
            break;
        }
        match paths::scan_root(source, home) {
            Ok(path) => {
                let global = options.respect_default_excludes
                    && (path == Path::new("/") || Some(&path) == home_path.as_ref());
                roots.push(Root { path, global });
            }
            Err(error) => counters.skip(Path::new(source), Some(&error)),
        }
    }
    if roots.is_empty() && !cancel.load(Relaxed) {
        return Err(counters
            .samples
            .into_inner()
            .unwrap()
            .into_iter()
            .next()
            .map(|sample| format!("{} — {}", sample.path, sample.reason.message(sample.code)))
            .unwrap_or_else(|| t().no_folders.clone()));
    }
    let roots = deduplicate(&mut rules, roots);
    let worker_count = thread::available_parallelism()
        .map(|count| count.get())
        .unwrap_or(2)
        .clamp(2, 4);
    let work = WorkPool::new(roots, worker_count);
    emit(ScanEvent::Started);

    let (total_items, total_bytes) = thread::scope(|scope| {
        let (sender, receiver) = mpsc::sync_channel(worker_count * BATCH_SIZE);
        for _ in 0..worker_count {
            let walker = Walker {
                work: &work,
                rules: &rules,
                counters: &counters,
                cancel,
                sender: sender.clone(),
            };
            scope.spawn(move || walker.run());
        }
        drop(sender);
        publish(receiver, &counters, &emit)
    });

    let (scanned_dirs, skipped_dirs, unreadable_dirs) = counters.stats();
    emit(ScanEvent::Finished {
        total_items,
        total_bytes,
        scanned_dirs,
        skipped_dirs,
        unreadable_dirs,
        skipped_samples: counters.samples.into_inner().unwrap(),
        duration_ms: started.elapsed().as_millis() as u64,
        cancelled: cancel.load(Relaxed),
    });
    Ok(())
}

struct Root {
    path: PathBuf,
    global: bool,
}

struct Rules {
    home_library: Option<PathBuf>,
    include_library: bool,
    include_tool_caches: bool,
    include_hidden: bool,
    explicit_branches: HashSet<PathBuf>,
}

impl Rules {
    fn skip(&self, path: &Path, global: bool) -> bool {
        let Some(name) = path.file_name() else {
            return false;
        };
        if is_system_path(path) || is_private_directory(name) {
            return true;
        }
        if !global {
            return false;
        }
        if path == Path::new("/Volumes") {
            return true;
        }
        if self.home_library.as_deref() == Some(path) {
            return !self.include_library;
        }
        let name = name.as_bytes();
        if name
            .get(name.len().saturating_sub(4)..)
            .is_some_and(|suffix| suffix.eq_ignore_ascii_case(b".app"))
        {
            return true;
        }
        const TOOL_CACHES: &[&[u8]] = &[
            b".nvm",
            b".fnm",
            b".volta",
            b".asdf",
            b".mise",
            b".npm",
            b".pnpm-store",
            b".yarn",
            b".bun",
        ];
        if TOOL_CACHES
            .iter()
            .any(|cache| name.eq_ignore_ascii_case(cache))
        {
            return !self.include_tool_caches;
        }
        !self.include_hidden && name.starts_with(b".")
    }
}

fn deduplicate(rules: &mut Rules, mut roots: Vec<Root>) -> Vec<Root> {
    roots.sort_unstable_by(|left, right| left.path.cmp(&right.path));
    let mut retained: Vec<Root> = Vec::with_capacity(roots.len());
    for root in roots {
        let parents = retained
            .iter()
            .filter(|parent| root.path.starts_with(&parent.path));
        if parents.clone().any(|parent| {
            root.path == parent.path
                || !parent.global
                || (root.global
                    && root
                        .path
                        .ancestors()
                        .take_while(|prefix| *prefix != parent.path)
                        .all(|prefix| !rules.skip(prefix, true)))
        }) {
            continue;
        }
        // A global job hands an explicitly selected subtree to its own job so
        // each directory still belongs to one DFS and gets the intended rules.
        if !root.global && parents.count() != 0 {
            rules.explicit_branches.insert(root.path.clone());
        }
        retained.push(root);
    }
    retained
}

enum Job {
    Root(Root),
    Branch {
        path: PathBuf,
        fd: OwnedFd,
        global: bool,
    },
}

struct Queue {
    roots: std::vec::IntoIter<Root>,
    branches: Vec<Job>,
    active: usize,
}

struct WorkPool {
    queue: Mutex<Queue>,
    available: Condvar,
    limit: usize,
}

impl WorkPool {
    fn new(roots: Vec<Root>, limit: usize) -> Self {
        // LIFO branches are serviced before the next root to keep the active tree small.
        Self {
            queue: Mutex::new(Queue {
                roots: roots.into_iter(),
                branches: Vec::with_capacity(limit),
                active: 0,
            }),
            available: Condvar::new(),
            limit,
        }
    }

    fn next(&self, cancel: &AtomicBool) -> Option<Job> {
        let mut queue = self.queue.lock().unwrap();
        while !cancel.load(Relaxed) {
            if let Some(job) = queue
                .branches
                .pop()
                .or_else(|| queue.roots.next().map(Job::Root))
            {
                queue.active += 1;
                return Some(job);
            }
            if queue.active == 0 {
                break;
            }
            (queue, _) = self.available.wait_timeout(queue, REPORT_INTERVAL).unwrap();
        }
        None
    }

    fn offer(&self, path: &Path, fd: OwnedFd, global: bool) -> Result<(), OwnedFd> {
        let mut queue = self.queue.lock().unwrap();
        if queue.branches.len() == self.limit {
            return Err(fd);
        }
        queue.branches.push(Job::Branch {
            path: path.to_owned(),
            fd,
            global,
        });
        self.available.notify_one();
        Ok(())
    }

    fn complete(&self) {
        let mut queue = self.queue.lock().unwrap();
        queue.active -= 1;
        if queue.active == 0 {
            self.available.notify_all();
        }
    }
}

#[derive(Default)]
struct Counters {
    scanned: AtomicU64,
    skipped: AtomicU64,
    unreadable: AtomicU64,
    current: Mutex<String>,
    samples: Mutex<Vec<SkippedSample>>,
}

impl Counters {
    fn scanned(&self, path: &Path) {
        let previous = self.scanned.fetch_add(1, Relaxed);
        if previous.is_multiple_of(64) {
            *self.current.lock().unwrap() = path.to_string_lossy().into_owned();
        }
    }

    fn skip(&self, path: &Path, error: Option<&io::Error>) {
        self.skipped.fetch_add(1, Relaxed);
        if let Some(error) = error {
            if self.unreadable.fetch_add(1, Relaxed) < SAMPLE_LIMIT {
                self.samples.lock().unwrap().push(SkippedSample {
                    path: path.to_string_lossy().into_owned(),
                    reason: Reason::from_io(error),
                    code: error.raw_os_error(),
                });
            }
        }
    }

    fn stats(&self) -> (u64, u64, u64) {
        (
            self.scanned.load(Relaxed),
            self.skipped.load(Relaxed),
            self.unreadable.load(Relaxed),
        )
    }
}

struct Walker<'a> {
    work: &'a WorkPool,
    rules: &'a Rules,
    counters: &'a Counters,
    cancel: &'a AtomicBool,
    sender: SyncSender<NodeModulesEntry>,
}

impl Walker<'_> {
    fn run(&self) {
        while let Some(job) = self.work.next(self.cancel) {
            match job {
                Job::Root(Root { path, global }) => match open_absolute_dir(&path) {
                    Ok(fd) => self.walk(path, fd, global),
                    Err(error) => self.counters.skip(&path, Some(&error)),
                },
                Job::Branch { path, fd, global } => self.walk(path, fd, global),
            }
            self.work.complete();
        }
    }

    fn walk(&self, mut path: PathBuf, fd: OwnedFd, global: bool) {
        if path.file_name() == Some(OsStr::new("node_modules")) {
            self.report_item(&mut path, fd);
            return;
        }
        let mut stack = Vec::new();
        self.enter(&path, fd, &mut stack);
        while let Some(dir) = stack.last_mut() {
            if self.cancel.load(Relaxed) {
                break;
            }
            let entry = match dir.next_entry() {
                Ok(Some(entry)) => entry,
                Ok(None) => {
                    stack.pop();
                    path.pop();
                    continue;
                }
                Err(error) => {
                    self.counters.skip(&path, Some(&error));
                    stack.pop();
                    path.pop();
                    continue;
                }
            };
            let name = OsStr::from_bytes(entry.name.to_bytes());
            let is_dir = match entry.kind {
                libc::DT_DIR => true,
                libc::DT_UNKNOWN => match entry_stat(entry.parent, entry.name) {
                    Ok(stat) => kind(&stat) == libc::S_IFDIR,
                    Err(error) => {
                        self.counters.skip(&path.join(name), Some(&error));
                        false
                    }
                },
                _ => false,
            };
            if !is_dir {
                continue;
            }

            path.push(name);
            if global && self.rules.explicit_branches.contains(&path) {
                path.pop();
                continue;
            }
            if self.rules.skip(&path, global) {
                self.counters.skip(&path, None);
                path.pop();
                continue;
            }
            let fd = match open_dir_at(entry.parent, entry.name) {
                Ok(fd) => fd,
                Err(error) => {
                    self.counters.skip(&path, Some(&error));
                    path.pop();
                    continue;
                }
            };
            if name == "node_modules" {
                self.report_item(&mut path, fd);
                path.pop();
            } else if let Err(fd) = self.work.offer(&path, fd, global) {
                if !self.enter(&path, fd, &mut stack) {
                    path.pop();
                }
            } else {
                path.pop();
            }
        }
    }

    fn enter(&self, path: &Path, fd: OwnedFd, stack: &mut Vec<DirEntries>) -> bool {
        match DirEntries::new(fd) {
            Ok(dir) => {
                self.counters.scanned(path);
                stack.push(dir);
                true
            }
            Err(error) => {
                self.counters.skip(path, Some(&error));
                false
            }
        }
    }

    fn report_item(&self, path: &mut PathBuf, fd: OwnedFd) {
        let Some(display_path) = path.to_str().map(str::to_owned) else {
            self.counters
                .skip(path, Some(&Reason::InvalidCharacters.invalid()));
            return;
        };
        let stat = match fd_stat(fd.as_fd()) {
            Ok(stat) => stat,
            Err(error) => {
                self.counters.skip(path, Some(&error));
                return;
            }
        };
        let usage = self.measure(path, fd, &stat);
        if self.cancel.load(Relaxed) {
            return;
        }
        let parent = path.parent().unwrap_or_else(|| Path::new("/"));
        let project = parent.file_name().and_then(OsStr::to_str).unwrap_or("/");
        let modified_ms = (stat.st_mtime as u64)
            .saturating_mul(1000)
            .saturating_add((stat.st_mtime_nsec as u64) / 1_000_000);
        let _ = self.sender.send(NodeModulesEntry {
            id: 0,
            path: display_path,
            project_name: project.to_owned(),
            parent_dir: parent.to_string_lossy().into_owned(),
            size_bytes: usage.bytes,
            size_incomplete: usage.incomplete,
            file_count: usage.files,
            modified_ms: if stat.st_mtime < 0 { 0 } else { modified_ms },
        });
    }

    fn measure(&self, path: &mut PathBuf, fd: OwnedFd, root: &libc::stat) -> Usage {
        let mut usage = Usage {
            bytes: allocated(root),
            ..Usage::default()
        };
        let mut hardlinks = HashSet::new();
        let mut stack = Vec::new();
        if !self.enter(path, fd, &mut stack) {
            usage.incomplete = true;
            return usage;
        }

        while let Some(dir) = stack.last_mut() {
            if self.cancel.load(Relaxed) {
                break;
            }
            let entry = match dir.next_entry() {
                Ok(Some(entry)) => entry,
                Ok(None) => {
                    stack.pop();
                    if !stack.is_empty() {
                        path.pop();
                    }
                    continue;
                }
                Err(error) => {
                    usage.incomplete = true;
                    self.counters.skip(path, Some(&error));
                    stack.pop();
                    if !stack.is_empty() {
                        path.pop();
                    }
                    continue;
                }
            };
            if entry.kind == libc::DT_LNK {
                continue;
            }
            let metadata = match entry_stat(entry.parent, entry.name) {
                Ok(metadata) => metadata,
                Err(error) => {
                    usage.incomplete = true;
                    if entry.kind == libc::DT_DIR {
                        let failed = path.join(OsStr::from_bytes(entry.name.to_bytes()));
                        self.counters.skip(&failed, Some(&error));
                    }
                    continue;
                }
            };
            match kind(&metadata) {
                libc::S_IFDIR => {
                    path.push(OsStr::from_bytes(entry.name.to_bytes()));
                    if metadata.st_dev != root.st_dev {
                        self.counters.skip(path, None);
                        path.pop();
                        usage.incomplete = true;
                        continue;
                    }
                    usage.bytes = usage.bytes.saturating_add(allocated(&metadata));
                    let entered = match open_dir_at(entry.parent, entry.name) {
                        Ok(fd) => self.enter(path, fd, &mut stack),
                        Err(error) => {
                            self.counters.skip(path, Some(&error));
                            false
                        }
                    };
                    if !entered {
                        path.pop();
                        usage.incomplete = true;
                    }
                }
                libc::S_IFREG => {
                    usage.files += 1;
                    let key = (metadata.st_dev, metadata.st_ino);
                    if metadata.st_nlink <= 1 || hardlinks.insert(key) {
                        usage.bytes = usage.bytes.saturating_add(allocated(&metadata));
                    }
                }
                _ => {}
            }
        }
        // Cancellation can leave the cursor several levels below the item.
        for _ in 1..stack.len() {
            path.pop();
        }
        usage
    }
}

#[derive(Default)]
struct Usage {
    bytes: u64,
    files: u64,
    incomplete: bool,
}

fn kind(metadata: &libc::stat) -> libc::mode_t {
    metadata.st_mode & libc::S_IFMT
}

fn allocated(metadata: &libc::stat) -> u64 {
    (metadata.st_blocks.max(0) as u64).saturating_mul(512)
}

fn fd_stat(fd: BorrowedFd<'_>) -> io::Result<libc::stat> {
    read_stat(|metadata| unsafe { libc::fstat(fd.as_raw_fd(), metadata) })
}

fn entry_stat(parent: BorrowedFd<'_>, name: &CStr) -> io::Result<libc::stat> {
    read_stat(|metadata| unsafe {
        libc::fstatat(
            parent.as_raw_fd(),
            name.as_ptr(),
            metadata,
            libc::AT_SYMLINK_NOFOLLOW,
        )
    })
}

fn read_stat(fill: impl FnOnce(*mut libc::stat) -> libc::c_int) -> io::Result<libc::stat> {
    let mut metadata = MaybeUninit::uninit();
    if fill(metadata.as_mut_ptr()) == -1 {
        return Err(io::Error::last_os_error());
    }
    Ok(unsafe { metadata.assume_init() })
}

fn publish(
    receiver: Receiver<NodeModulesEntry>,
    counters: &Counters,
    emit: &impl Fn(ScanEvent),
) -> (u64, u64) {
    let mut deadline = Instant::now() + REPORT_INTERVAL;
    let mut batch = Vec::with_capacity(BATCH_SIZE);
    let mut total_items = 0;
    let mut total_bytes = 0_u64;
    loop {
        match receiver.recv_timeout(deadline.saturating_duration_since(Instant::now())) {
            Ok(mut item) => {
                total_items += 1;
                total_bytes = total_bytes.saturating_add(item.size_bytes);
                item.id = total_items;
                batch.push(item);
                if batch.len() == BATCH_SIZE {
                    flush(&mut batch, counters, emit);
                }
            }
            Err(RecvTimeoutError::Timeout) => {}
            Err(RecvTimeoutError::Disconnected) => break,
        }
        if Instant::now() >= deadline {
            if batch.is_empty() {
                let (scanned_dirs, skipped_dirs, unreadable_dirs) = counters.stats();
                let current_dir = counters.current.lock().unwrap().clone();
                emit(ScanEvent::Progress {
                    current_dir,
                    scanned_dirs,
                    skipped_dirs,
                    unreadable_dirs,
                });
            } else {
                flush(&mut batch, counters, emit);
            }
            deadline = Instant::now() + REPORT_INTERVAL;
        }
    }
    flush(&mut batch, counters, emit);
    (total_items, total_bytes)
}

fn flush(batch: &mut Vec<NodeModulesEntry>, counters: &Counters, emit: &impl Fn(ScanEvent)) {
    if !batch.is_empty() {
        let (scanned_dirs, skipped_dirs, unreadable_dirs) = counters.stats();
        emit(ScanEvent::Batch {
            items: std::mem::replace(batch, Vec::with_capacity(BATCH_SIZE)),
            scanned_dirs,
            skipped_dirs,
            unreadable_dirs,
        });
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use std::os::unix::fs::{symlink, MetadataExt};

    #[test]
    fn skipped_samples_keep_localizable_reasons_and_original_paths() {
        let counters = Counters::default();
        counters.skip(
            Path::new("/project"),
            Some(&io::Error::from_raw_os_error(libc::EACCES)),
        );
        counters.skip(Path::new("a — b"), Some(&Reason::AbsolutePath.invalid()));
        let samples = counters.samples.into_inner().unwrap();
        assert_eq!(
            serde_json::to_value(samples).unwrap(),
            serde_json::json!([
                { "path": "/project", "reason": "permission_denied", "code": libc::EACCES },
                { "path": "a — b", "reason": "absolute_path", "code": null }
            ])
        );
    }

    fn collect(roots: &[&Path], home: Option<&Path>, flags: (bool, bool)) -> Vec<ScanEvent> {
        let mut events = Vec::new();
        let options = options(roots, flags);
        let cancel = AtomicBool::new(false);
        let receiver = Mutex::new(&mut events);
        scan_with_home(options, home, &cancel, |event| {
            receiver.lock().unwrap().push(event)
        })
        .unwrap();
        events
    }

    fn options(
        roots: &[&Path],
        (include_library, include_tool_caches): (bool, bool),
    ) -> ScanOptions {
        ScanOptions {
            roots: roots
                .iter()
                .map(|path| path.to_str().unwrap().to_owned())
                .collect(),
            include_library,
            include_tool_caches,
            include_hidden: false,
            respect_default_excludes: true,
        }
    }

    fn items(events: &[ScanEvent]) -> impl Iterator<Item = &NodeModulesEntry> {
        events
            .iter()
            .filter_map(|event| match event {
                ScanEvent::Batch { items, .. } => Some(items.iter()),
                _ => None,
            })
            .flatten()
    }

    fn make_project(root: &Path, project: &str) -> PathBuf {
        let path = root.join(project).join("node_modules");
        fs::create_dir_all(&path).unwrap();
        path
    }

    #[test]
    fn scans_nested_projects_prunes_dependencies_and_deduplicates_roots() {
        let fixture = tempfile::tempdir().unwrap();
        let root = fs::canonicalize(fixture.path()).unwrap();
        let project = make_project(&root, "work/one");
        make_project(&project, "package");
        make_project(&root, "work/archive/two");
        make_project(&root, "three");
        let events = collect(&[&root.join("work"), &root, &root], None, (false, false));
        let names: HashSet<_> = items(&events)
            .map(|entry| entry.project_name.as_str())
            .collect();
        assert_eq!(items(&events).count(), 3);
        assert_eq!(names, HashSet::from(["one", "two", "three"]));
    }

    #[test]
    fn skips_symlinks_and_counts_allocated_hardlinked_bytes_once() {
        let fixture = tempfile::tempdir().unwrap();
        let root = fs::canonicalize(fixture.path()).unwrap();
        let outside = tempfile::tempdir().unwrap();
        let outside_modules = make_project(outside.path(), "outside");
        fs::write(outside_modules.join("large"), vec![42_u8; 64 * 1024]).unwrap();
        let modules = make_project(&root, "project");
        let payload = modules.join("source");
        fs::write(&payload, vec![1_u8; 8192]).unwrap();
        fs::hard_link(&payload, modules.join("hardlink")).unwrap();
        symlink(outside.path(), root.join("linked-projects")).unwrap();
        symlink(&outside_modules, modules.join("linked-dir")).unwrap();
        symlink(outside_modules.join("large"), modules.join("linked-file")).unwrap();
        let events = collect(&[&root], None, (false, false));
        let entries: Vec<_> = items(&events).collect();

        assert_eq!(entries.len(), 1);
        assert_eq!(entries[0].file_count, 2);
        assert!(!entries[0].size_incomplete);
        assert_eq!(
            entries[0].size_bytes,
            512 * (fs::metadata(payload).unwrap().blocks()
                + fs::metadata(modules).unwrap().blocks())
        );
    }

    #[test]
    fn filters_global_paths_and_allows_explicit_excluded_roots() {
        let fixture = tempfile::tempdir().unwrap();
        let home = fs::canonicalize(fixture.path()).unwrap();
        make_project(&home, "project");
        make_project(&home, "Library/library-project");
        make_project(&home, "tools/.pnpm-store/cache-project");
        make_project(&home, "Sample.app/Contents/app-project");
        make_project(&home, ".hidden/hidden-project");
        make_project(&home, ".git/git-project");
        make_project(&home, ".Trash/trashed-project");
        let global = collect(&[Path::new("~")], Some(&home), (false, false));
        let global_enabled = collect(&[&home], Some(&home), (true, true));
        let explicit_app = collect(
            &[&home, &home.join("Sample.app/Contents")],
            Some(&home),
            (false, false),
        );
        let names = |events: &[ScanEvent]| -> HashSet<String> {
            items(events)
                .map(|entry| entry.project_name.clone())
                .collect()
        };

        assert_eq!(names(&global), HashSet::from(["project".to_owned()]));
        assert_eq!(
            names(&global_enabled),
            ["project", "library-project", "cache-project"]
                .map(str::to_owned)
                .into()
        );
        assert_eq!(
            names(&explicit_app),
            ["project", "app-project"].map(str::to_owned).into()
        );
    }

    #[test]
    fn ignores_duplicate_volume_mounts_only_in_global_scan() {
        let rules = Rules {
            home_library: None,
            include_library: false,
            include_tool_caches: false,
            include_hidden: false,
            explicit_branches: HashSet::new(),
        };
        assert!(!rules.skip(Path::new("/Users"), true));
        assert!(rules.skip(Path::new("/Volumes"), true));
        assert!(!rules.skip(Path::new("/Volumes"), false));
    }

    #[test]
    fn explicit_subtree_overrides_global_filters_without_duplicate_scans() {
        let fixture = tempfile::tempdir().unwrap();
        let home = fs::canonicalize(fixture.path()).unwrap();
        let work = home.join("work");
        let hidden = work.join(".hidden");
        make_project(&work, "app");
        make_project(&hidden, "private");
        make_project(&home, "default");
        make_project(&home, ".hidden/filtered");

        let events = collect(
            &[Path::new("~"), &work, &hidden],
            Some(&home),
            (false, false),
        );
        let found: HashSet<_> = items(&events)
            .map(|entry| entry.project_name.as_str())
            .collect();
        assert_eq!(items(&events).count(), 3);
        assert_eq!(found, HashSet::from(["app", "private", "default"]));
    }

    #[test]
    fn cancellation_finishes_without_enumerating_work() {
        let fixture = tempfile::tempdir().unwrap();
        let root = fs::canonicalize(fixture.path()).unwrap();
        make_project(&root, "project");
        let events = Mutex::new(Vec::new());
        let cancel = AtomicBool::new(false);
        scan_with_home(options(&[&root], (false, false)), None, &cancel, |event| {
            if matches!(event, ScanEvent::Started) {
                cancel.store(true, Relaxed);
            }
            events.lock().unwrap().push(event);
        })
        .unwrap();
        assert!(matches!(
            events.into_inner().unwrap().last(),
            Some(ScanEvent::Finished {
                cancelled: true,
                total_items: 0,
                scanned_dirs: 0,
                ..
            })
        ));
    }

    #[test]
    fn batches_wide_results_without_dropping_entries() {
        let fixture = tempfile::tempdir().unwrap();
        let root = fs::canonicalize(fixture.path()).unwrap();
        for index in 0..121 {
            make_project(&root, &format!("project-{index}"));
        }
        let events = collect(&[&root], None, (false, false));
        assert_eq!(items(&events).count(), 121);
        assert!(events.iter().all(|event| match event {
            ScanEvent::Batch { items, .. } => !items.is_empty() && items.len() <= BATCH_SIZE,
            _ => true,
        }));
    }
}
