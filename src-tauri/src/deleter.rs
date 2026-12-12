use crate::models::{DeleteEvent, DeleteRequest};
use crate::paths::{
    absolute_path, is_system_path, open_absolute_dir, open_dir_at, real_path, DirEntries,
};
use std::collections::HashSet;
use std::ffi::{CStr, CString, OsStr};
use std::io;
use std::mem::MaybeUninit;
use std::os::fd::{AsFd, AsRawFd, BorrowedFd, OwnedFd};
use std::os::unix::ffi::OsStrExt;
use std::path::{Path, PathBuf};

const TARGET_NAME: &CStr = c"node_modules";

pub fn delete(request: DeleteRequest, mut emit: impl FnMut(DeleteEvent)) {
    let mut seen = HashSet::new();
    let paths = request
        .paths
        .into_iter()
        .filter(|path| seen.insert(path.clone()))
        .collect::<Vec<_>>();
    let total = paths.len() as u64;
    let mut freed_bytes = 0;
    let mut succeeded = 0;

    #[cfg(target_os = "macos")]
    let trash = {
        use trash::macos::{DeleteMethod, TrashContextExtMacos};
        let mut context = trash::TrashContext::new();
        context.set_delete_method(DeleteMethod::NsFileManager);
        context
    };
    #[cfg(not(target_os = "macos"))]
    let trash = trash::TrashContext::new();

    for (completed, path) in paths.into_iter().enumerate() {
        emit(DeleteEvent::Progress {
            completed: completed as u64,
            total,
            current_path: path.clone(),
            freed_bytes,
        });

        let result = validate_delete_target(Path::new(&path)).and_then(|target| {
            if request.permanent {
                purge(target, &mut freed_bytes)
            } else {
                // Moving to Trash keeps the allocated bytes on the same volume.
                target.verify_current_location()?;
                trash.delete(target.path).map_err(io::Error::other)
            }
        });
        if result.is_ok() {
            succeeded += 1;
        }
        emit(DeleteEvent::ItemResult {
            path,
            success: result.is_ok(),
            error: result.err().map(|error| error.to_string()),
        });
    }
    emit(DeleteEvent::Finished {
        succeeded,
        failed: total - succeeded,
        freed_bytes,
        permanent: request.permanent,
    });
}

struct Target {
    path: PathBuf,
    parent_path: PathBuf,
    parent: OwnedFd,
    parent_stat: libc::stat,
    directory: OwnedFd,
    stat: libc::stat,
}

impl Target {
    fn verify_current_location(&self) -> io::Result<()> {
        let parent = open_absolute_dir(&self.parent_path)?;
        check_same(&descriptor_stat(parent.as_fd())?, &self.parent_stat)?;
        check_same(&entry_stat(parent.as_fd(), TARGET_NAME)?, &self.stat)?;
        if real_path(self.directory.as_fd(), &self.path)? != self.path {
            return Err(invalid("清理目标的位置已变化，请重新扫描。"));
        }
        Ok(())
    }
}

fn validate_delete_target(path: &Path) -> io::Result<Target> {
    let path = absolute_path(path)?;
    check_protected(&path)?;
    check_target_name(&path)?;
    let parent_path = path.parent().ok_or_else(|| invalid("缺少项目目录。"))?;
    let parent = open_absolute_dir(parent_path)?;
    let parent_real_path = real_path(parent.as_fd(), parent_path)?;
    check_protected(&parent_real_path)?;
    let parent_stat = descriptor_stat(parent.as_fd())?;
    let stat = entry_stat(parent.as_fd(), TARGET_NAME)?;
    if !is_directory(&stat) {
        return Err(invalid("清理目标必须是真实目录，且不能是符号链接。"));
    }
    if stat.st_dev != parent_stat.st_dev {
        return Err(invalid("清理目标是另一个卷的挂载点。"));
    }

    let directory = open_dir_at(parent.as_fd(), TARGET_NAME)?;
    check_same(&descriptor_stat(directory.as_fd())?, &stat)?;
    let path = real_path(directory.as_fd(), &path)?;
    check_protected(&path)?;
    check_target_name(&path)?;
    if path.parent() != Some(parent_real_path.as_path()) {
        return Err(invalid("清理目标的位置已变化，请重新扫描。"));
    }
    Ok(Target {
        path,
        parent_path: parent_real_path,
        parent,
        parent_stat,
        directory,
        stat,
    })
}

fn check_target_name(path: &Path) -> io::Result<()> {
    if path.file_name() != Some(OsStr::new("node_modules")) {
        return Err(invalid("清理目标的目录名必须为 node_modules。"));
    }
    Ok(())
}

fn check_protected(path: &Path) -> io::Result<()> {
    let mut after_app = false;
    for component in path.components() {
        let name = component.as_os_str().as_bytes();
        if after_app && name.eq_ignore_ascii_case(b"Contents") {
            return Err(invalid("应用包 Contents 内的目录受保护。"));
        }
        after_app = name[name.len().saturating_sub(4)..].eq_ignore_ascii_case(b".app");
    }
    if is_system_path(path) {
        return Err(invalid("系统目录受保护。"));
    }
    Ok(())
}

fn invalid(message: &str) -> io::Error {
    io::Error::new(io::ErrorKind::InvalidInput, message)
}

fn check_same(observed: &libc::stat, expected: &libc::stat) -> io::Result<()> {
    if observed.st_dev != expected.st_dev
        || observed.st_ino != expected.st_ino
        || observed.st_mode & libc::S_IFMT != expected.st_mode & libc::S_IFMT
    {
        return Err(invalid("清理目标已发生变化，请重新扫描。"));
    }
    Ok(())
}

fn entry_stat(parent: BorrowedFd<'_>, name: &CStr) -> io::Result<libc::stat> {
    let mut stat = MaybeUninit::uninit();
    // A successful fstatat fills stat and does not resolve the final symlink.
    check_status(unsafe {
        libc::fstatat(
            parent.as_raw_fd(),
            name.as_ptr(),
            stat.as_mut_ptr(),
            libc::AT_SYMLINK_NOFOLLOW,
        )
    })?;
    Ok(unsafe { stat.assume_init() })
}

fn descriptor_stat(file: BorrowedFd<'_>) -> io::Result<libc::stat> {
    let mut stat = MaybeUninit::uninit();
    check_status(unsafe { libc::fstat(file.as_raw_fd(), stat.as_mut_ptr()) })?;
    Ok(unsafe { stat.assume_init() })
}

fn is_directory(stat: &libc::stat) -> bool {
    stat.st_mode & libc::S_IFMT == libc::S_IFDIR
}

fn check_status(status: libc::c_int) -> io::Result<()> {
    if status == -1 {
        Err(io::Error::last_os_error())
    } else {
        Ok(())
    }
}

fn unlink_entry(parent: BorrowedFd<'_>, name: &CStr, flags: libc::c_int) -> io::Result<()> {
    // unlinkat treats the final name as an entry in the pinned parent, even for symlinks.
    check_status(unsafe { libc::unlinkat(parent.as_raw_fd(), name.as_ptr(), flags) })
}

fn remove_directory(parent: BorrowedFd<'_>, name: &CStr, stat: &libc::stat) -> io::Result<()> {
    check_same(&entry_stat(parent, name)?, stat)?;
    unlink_entry(parent, name, libc::AT_REMOVEDIR)
}

fn allocated_bytes(stat: &libc::stat) -> u64 {
    (stat.st_blocks.max(0) as u64).saturating_mul(512)
}

fn purge(target: Target, freed_bytes: &mut u64) -> io::Result<()> {
    target.verify_current_location()?;
    let device = target.stat.st_dev;
    let mut stack = vec![DirectoryFrame::new(
        target.directory,
        TARGET_NAME.to_owned(),
        target.stat,
    )?];

    while let Some(frame) = stack.last_mut() {
        let name = frame
            .entries
            .next_entry()?
            .map(|entry| entry.name.to_owned());
        if let Some(name) = name {
            let stat = match frame.access(|directory| entry_stat(directory, &name)) {
                Ok(stat) => stat,
                Err(error) if error.kind() == io::ErrorKind::NotFound => continue,
                Err(error) => return Err(error),
            };
            if stat.st_dev != device {
                return Err(invalid("清理目录内存在另一个卷的挂载点。"));
            }

            if is_directory(&stat) {
                let directory = match open_dir_at(frame.entries.as_fd(), &name) {
                    Ok(directory) => directory,
                    Err(error) if error.kind() == io::ErrorKind::NotFound => continue,
                    Err(error) => return Err(error),
                };
                check_same(&descriptor_stat(directory.as_fd())?, &stat)?;
                stack.push(DirectoryFrame::new(directory, name, stat)?);
            } else {
                match frame.access(|parent| unlink_entry(parent, &name, 0)) {
                    Ok(()) => {
                        if stat.st_mode & libc::S_IFMT == libc::S_IFREG && stat.st_nlink == 1 {
                            *freed_bytes = freed_bytes.saturating_add(allocated_bytes(&stat));
                        }
                    }
                    Err(error) if error.kind() == io::ErrorKind::NotFound => {}
                    Err(error) => return Err(error),
                }
            }
        } else {
            let mut frame = stack.pop().expect("current directory is on the stack");
            if let Some(parent) = stack.last_mut() {
                parent.access(|directory| remove_directory(directory, &frame.name, &frame.stat))?;
            } else {
                remove_directory(target.parent.as_fd(), TARGET_NAME, &frame.stat)?;
            }
            frame.original_mode = None;
            *freed_bytes = freed_bytes.saturating_add(allocated_bytes(&frame.stat));
        }
    }
    Ok(())
}

struct DirectoryFrame {
    entries: DirEntries,
    name: CString,
    stat: libc::stat,
    original_mode: Option<libc::mode_t>,
}

impl DirectoryFrame {
    fn new(directory: OwnedFd, name: CString, stat: libc::stat) -> io::Result<Self> {
        Ok(Self {
            entries: DirEntries::new(directory)?,
            name,
            stat,
            original_mode: None,
        })
    }

    fn access<T>(&mut self, operation: impl Fn(BorrowedFd<'_>) -> io::Result<T>) -> io::Result<T> {
        let fd = self.entries.as_fd();
        let first = operation(fd);
        if first
            .as_ref()
            .is_err_and(|error| error.kind() == io::ErrorKind::PermissionDenied)
            && self.original_mode.is_none()
        {
            let stat = descriptor_stat(fd)?;
            let old_mode = stat.st_mode & 0o7777;
            if stat.st_uid == unsafe { libc::geteuid() } && old_mode & 0o700 != 0o700 {
                // Change only the permissions of this owned, open directory inside the target.
                check_status(unsafe { libc::fchmod(fd.as_raw_fd(), old_mode | 0o700) })?;
                self.original_mode = Some(old_mode);
                return operation(fd);
            }
        }
        first
    }
}

impl Drop for DirectoryFrame {
    fn drop(&mut self) {
        if let Some(mode) = self.original_mode {
            unsafe { libc::fchmod(self.entries.as_fd().as_raw_fd(), mode) };
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs::{self, Permissions};
    use std::os::unix::fs::{symlink, PermissionsExt};

    #[test]
    fn rejects_protected_named_targets_and_path_aliases() {
        let fixture = tempfile::tempdir().unwrap();
        let root = fixture.path().canonicalize().unwrap();
        let project = root.join("project");
        fs::create_dir_all(project.join("node_modules")).unwrap();
        fs::create_dir(project.join("src")).unwrap();
        symlink(&project, root.join("alias")).unwrap();
        symlink(project.join("node_modules"), root.join("node_modules")).unwrap();

        assert!(validate_delete_target(&project.join("node_modules")).is_ok());
        assert!(validate_delete_target(&project.join("src")).is_err());
        assert!(validate_delete_target(&root.join("alias/node_modules")).is_err());
        assert!(validate_delete_target(&root.join("node_modules")).is_err());
        assert!(validate_delete_target(&root.join("project/../project/node_modules")).is_err());
        assert!(validate_delete_target(Path::new("project/node_modules")).is_err());
        assert!(validate_delete_target(Path::new("/System/Fake/node_modules")).is_err());

        let bundle = root.join("Example.APP/Contents/Resources/node_modules");
        fs::create_dir_all(&bundle).unwrap();
        assert!(validate_delete_target(&bundle).is_err());

        let case_variant = root.join("wrong-case");
        fs::create_dir_all(case_variant.join("Node_Modules")).unwrap();
        assert!(validate_delete_target(&case_variant.join("node_modules")).is_err());
    }

    #[test]
    fn permanent_cleanup_repairs_read_only_directories_and_leaves_external_links_untouched() {
        let fixture = tempfile::tempdir().unwrap();
        let root = fixture.path().canonicalize().unwrap();
        let target = root.join("project/node_modules");
        let readonly = target.join("pkg/readonly");
        fs::create_dir_all(&readonly).unwrap();
        let external = root.join("source");
        fs::create_dir(&external).unwrap();
        fs::write(external.join("original"), vec![1_u8; 16_384]).unwrap();
        fs::write(readonly.join("own"), vec![2_u8; 16_384]).unwrap();
        fs::hard_link(external.join("original"), readonly.join("shared")).unwrap();
        symlink(&external, readonly.join("link")).unwrap();
        fs::set_permissions(&readonly, Permissions::from_mode(0o400)).unwrap();
        fs::set_permissions(&target, Permissions::from_mode(0o555)).unwrap();

        let mut events = Vec::new();
        delete(
            DeleteRequest {
                paths: vec![target.to_string_lossy().into_owned()],
                permanent: true,
            },
            |event| events.push(event),
        );
        assert!(!target.exists());
        assert!(external.join("original").is_file());
        assert!(matches!(
            events.last(),
            Some(DeleteEvent::Finished {
                succeeded: 1,
                failed: 0,
                freed_bytes: 1..,
                permanent: true,
            })
        ));
    }

    #[test]
    fn a_target_replaced_with_a_symlink_is_rejected_before_purge() {
        let fixture = tempfile::tempdir().unwrap();
        let root = fixture.path().canonicalize().unwrap();
        let original = root.join("project/node_modules");
        let moved = root.join("moved");
        fs::create_dir_all(&original).unwrap();
        fs::write(original.join("untouched"), b"original content").unwrap();
        let target = validate_delete_target(&original).unwrap();
        fs::rename(&original, &moved).unwrap();
        symlink(&moved, &original).unwrap();
        let mut freed_bytes = 0;
        assert!(purge(target, &mut freed_bytes).is_err());
        assert!(moved.join("untouched").is_file());
    }
}
