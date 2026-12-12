use crate::i18n::{io_message, Reason};
use crate::models::{InvalidPath, PathValidation};
use std::ffi::{CStr, CString, OsStr};
use std::io;
use std::os::fd::{AsFd, AsRawFd, BorrowedFd, FromRawFd, OwnedFd};
use std::os::unix::ffi::OsStrExt;
use std::path::{Component, Path, PathBuf};
use std::ptr::NonNull;

const DIRECTORY_FLAGS: libc::c_int =
    libc::O_RDONLY | libc::O_DIRECTORY | libc::O_NOFOLLOW | libc::O_CLOEXEC;

pub fn home_dir() -> Option<PathBuf> {
    std::env::var_os("HOME")
        .map(PathBuf::from)
        .filter(|path| path.is_absolute())
}

pub fn absolute_path(path: &Path) -> io::Result<PathBuf> {
    if !path.is_absolute() {
        return Err(Reason::AbsolutePath.invalid());
    }

    let mut normalized = PathBuf::from("/");
    for part in path.components().skip(1) {
        let Component::Normal(name) = part else {
            return Err(Reason::ParentPath.invalid());
        };
        // Translate macOS's three fixed short names without traversing links.
        #[cfg(target_os = "macos")]
        if normalized == Path::new("/") && matches!(name.to_str(), Some("tmp" | "var" | "etc")) {
            normalized.push("private");
        }
        normalized.push(name);
    }
    Ok(normalized)
}

pub fn open_dir_at(parent: BorrowedFd<'_>, name: &CStr) -> io::Result<OwnedFd> {
    // openat opens a single component relative to the already verified directory.
    owned_fd(unsafe { libc::openat(parent.as_raw_fd(), name.as_ptr(), DIRECTORY_FLAGS) })
}

fn owned_fd(fd: libc::c_int) -> io::Result<OwnedFd> {
    if fd == -1 {
        Err(io::Error::last_os_error())
    } else {
        // The successful open transfers ownership of this new descriptor.
        Ok(unsafe { OwnedFd::from_raw_fd(fd) })
    }
}

pub fn open_absolute_dir(path: &Path) -> io::Result<OwnedFd> {
    let path = absolute_path(path)?;
    let mut directory = owned_fd(unsafe { libc::open(c"/".as_ptr(), DIRECTORY_FLAGS) })?;
    for part in path.components().skip(1) {
        let name = CString::new(part.as_os_str().as_bytes())
            .map_err(|_| Reason::InvalidCharacters.invalid())?;
        directory = open_dir_at(directory.as_fd(), &name)?;
    }
    Ok(directory)
}

pub(crate) struct DirEntries(NonNull<libc::DIR>);

pub(crate) struct DirEntry<'a> {
    pub parent: BorrowedFd<'a>,
    pub name: &'a CStr,
    pub kind: libc::c_uchar,
}

impl DirEntries {
    pub(crate) fn new(fd: OwnedFd) -> io::Result<Self> {
        // fdopendir takes ownership only on success.
        let stream = NonNull::new(unsafe { libc::fdopendir(fd.as_raw_fd()) })
            .ok_or_else(io::Error::last_os_error)?;
        std::mem::forget(fd);
        Ok(Self(stream))
    }

    pub(crate) fn next_entry(&mut self) -> io::Result<Option<DirEntry<'_>>> {
        loop {
            // readdir keeps this entry live until the next call on this stream.
            let entry = unsafe {
                let errno = errno_ptr();
                *errno = 0;
                let entry = libc::readdir(self.0.as_ptr());
                if entry.is_null() {
                    return if *errno == 0 {
                        Ok(None)
                    } else {
                        Err(io::Error::from_raw_os_error(*errno))
                    };
                }
                entry
            };
            // Entries have variable record lengths. Read the named fields
            // directly without borrowing the full fixed-size libc::dirent.
            let name = unsafe { CStr::from_ptr(std::ptr::addr_of!((*entry).d_name).cast()) };
            if matches!(name.to_bytes(), b"." | b"..") {
                continue;
            }
            return Ok(Some(DirEntry {
                parent: <Self as AsFd>::as_fd(self),
                name,
                kind: unsafe { (*entry).d_type },
            }));
        }
    }
}

impl AsFd for DirEntries {
    fn as_fd(&self) -> BorrowedFd<'_> {
        // The underlying descriptor belongs to the live stream.
        unsafe { BorrowedFd::borrow_raw(libc::dirfd(self.0.as_ptr())) }
    }
}

impl Drop for DirEntries {
    fn drop(&mut self) {
        unsafe { libc::closedir(self.0.as_ptr()) };
    }
}

#[cfg(target_os = "macos")]
unsafe fn errno_ptr() -> *mut libc::c_int {
    libc::__error()
}

#[cfg(target_os = "linux")]
unsafe fn errno_ptr() -> *mut libc::c_int {
    libc::__errno_location()
}

#[cfg(target_os = "macos")]
pub fn real_path(fd: BorrowedFd<'_>, _original: &Path) -> io::Result<PathBuf> {
    let mut buffer = [0; libc::PATH_MAX as usize];
    // F_GETPATH derives the canonical spelling from the verified open descriptor.
    let status = unsafe { libc::fcntl(fd.as_raw_fd(), libc::F_GETPATH, buffer.as_mut_ptr()) };
    if status == -1 {
        return Err(io::Error::last_os_error());
    }
    let name = CStr::from_bytes_until_nul(&buffer).map_err(io::Error::other)?;
    let path = PathBuf::from(OsStr::from_bytes(name.to_bytes()));
    if !path.is_absolute() {
        return Err(Reason::ResolvePath.invalid());
    }
    Ok(path)
}

#[cfg(not(target_os = "macos"))]
pub fn real_path(_fd: BorrowedFd<'_>, original: &Path) -> io::Result<PathBuf> {
    Ok(original.to_path_buf())
}

pub fn is_system_path(path: &Path) -> bool {
    ["/System", "/dev", "/cores", "/var/vm", "/private/var/vm"]
        .iter()
        .any(|prefix| {
            let prefix = Path::new(prefix);
            let mut components = path.components();
            prefix.components().all(|component| {
                components.next().is_some_and(|candidate| {
                    candidate
                        .as_os_str()
                        .as_bytes()
                        .eq_ignore_ascii_case(component.as_os_str().as_bytes())
                })
            })
        })
}

pub(crate) fn is_private_directory(name: &OsStr) -> bool {
    [b".git".as_slice(), b".hg", b".svn", b".Trash", b".Trashes"]
        .iter()
        .any(|item| name.as_bytes().eq_ignore_ascii_case(item))
}

fn expand(path: &str, home: Option<&Path>) -> io::Result<PathBuf> {
    if path == "~" || path.starts_with("~/") {
        let home = home.ok_or_else(|| Reason::NoHome.invalid())?;
        let tail = path.get(2..).unwrap_or_default().trim_start_matches('/');
        return absolute_path(&home.join(tail));
    }
    absolute_path(Path::new(path))
}

pub(crate) fn scan_root(path: &str, home: Option<&Path>) -> io::Result<PathBuf> {
    let input = expand(path, home)?;
    if is_system_path(&input) {
        return Err(Reason::SystemPath.invalid());
    }
    let fd = open_absolute_dir(&input)?;
    let resolved = real_path(fd.as_fd(), &input)?;
    if is_system_path(&resolved)
        || resolved
            .components()
            .any(|component| is_private_directory(component.as_os_str()))
    {
        return Err(Reason::ExcludedPath.invalid());
    }
    if resolved.parent().is_some_and(|parent| {
        parent
            .components()
            .any(|part| part.as_os_str() == "node_modules")
    }) {
        return Err(Reason::NestedPath.invalid());
    }
    if resolved.to_str().is_none() {
        return Err(Reason::InvalidCharacters.invalid());
    }
    Ok(resolved)
}

pub fn validate_paths(paths: Vec<String>) -> PathValidation {
    let home = home_dir();
    let mut valid = Vec::new();
    let mut invalid = Vec::new();
    for path in paths {
        match scan_root(&path, home.as_deref()) {
            Ok(path) => {
                let path = path
                    .into_os_string()
                    .into_string()
                    .expect("validated UTF-8 path");
                if !valid.contains(&path) {
                    valid.push(path);
                }
            }
            Err(error) => invalid.push(InvalidPath {
                path,
                error: io_message(&error),
            }),
        }
    }
    PathValidation { valid, invalid }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use std::os::unix::fs::symlink;

    #[test]
    fn expands_home_and_normalizes_separators() {
        let home = Path::new("/Users/test");
        assert_eq!(expand("~", Some(home)).unwrap(), home);
        assert_eq!(
            expand("~//example//./", Some(home)).unwrap(),
            Path::new("/Users/test/example")
        );
        assert!(expand("~/../example", Some(home)).is_err());
        assert!(expand("~other/example", Some(home)).is_err());
    }

    #[test]
    fn rejects_parent_and_leaf_symlinks() {
        let fixture = tempfile::tempdir().unwrap();
        let fixture_path = fs::canonicalize(fixture.path()).unwrap();
        let target = fixture_path.join("real");
        fs::create_dir_all(target.join("sub")).unwrap();
        let link = fixture_path.join("link");
        symlink(target, &link).unwrap();

        assert!(open_absolute_dir(&link).is_err());
        assert!(open_absolute_dir(&link.join("sub")).is_err());
    }

    #[test]
    fn protects_complete_system_components_with_case_variants() {
        for path in ["/system/Volumes/Data", "/private/VAR/vm/a", "/dev/fd"] {
            assert!(is_system_path(Path::new(path)));
        }
        assert!(!is_system_path(Path::new("/System Backup/project")));
        assert!(!is_system_path(Path::new("/Users/dev")));
    }
}
