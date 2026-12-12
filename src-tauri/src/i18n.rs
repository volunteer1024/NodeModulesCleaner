use std::{
    fmt, io,
    sync::{
        atomic::{AtomicUsize, Ordering},
        OnceLock,
    },
};

// The webview chooses one language for the single window, native menus and worker errors.
// Catalogs are embedded at compile time and parsed once, only when selected.
#[derive(serde::Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Messages {
    pub about: String,
    pub settings: String,
    pub services: String,
    pub hide: String,
    pub hide_others: String,
    pub show_all: String,
    pub quit: String,

    pub file: String,
    pub choose: String,
    pub path: String,
    pub close: String,
    pub edit: String,
    pub undo: String,
    pub redo: String,
    pub cut: String,
    pub copy: String,
    pub paste: String,
    pub select_all: String,
    pub find: String,

    pub scan: String,
    pub scan_view: String,
    pub scan_targets: String,
    pub scan_home: String,
    pub window: String,
    pub minimize: String,
    pub zoom: String,
    pub full_screen: String,
    pub bring_to_front: String,

    pub wait_scan: String,
    pub wait_cleanup: String,
    pub no_home: String,
    pub validation_failed: String,
    pub scan_failed: String,
    pub cleanup_failed: String,
    pub reveal_failed: String,
    pub no_folders: String,
    pub menu_failed: String,

    pub absolute_path: String,
    pub parent_path: String,
    pub resolve_path: String,
    pub system_path: String,
    pub excluded_path: String,
    pub nested_path: String,
    pub invalid_characters: String,

    pub target_changed: String,
    pub no_parent: String,
    pub target_link: String,
    pub target_mount: String,
    pub target_name: String,
    pub bundle_path: String,
    pub nested_mount: String,

    pub permission_denied: String,
    pub not_found: String,
    pub not_folder: String,
    pub symlink: String,
    pub read_only: String,
    pub busy: String,
    pub no_space: String,
    pub too_many_open: String,
    pub too_long: String,
    pub trash_failed: String,
    pub io_failed: String,
}

struct Catalog {
    code: &'static str,
    json: &'static str,
    messages: OnceLock<Messages>,
}

impl Catalog {
    fn messages(&self) -> &Messages {
        self.messages.get_or_init(|| {
            serde_json::from_str(self.json).expect("invalid embedded language catalog")
        })
    }
}

macro_rules! catalogs {
    ($($lang:literal),+ $(,)?) => {
        [$(Catalog {
            code: $lang,
            json: include_str!(concat!("../locales/", $lang, ".json")),
            messages: OnceLock::new(),
        }),+]
    };
}

static CATALOGS: [Catalog; 18] = catalogs!(
    "en", "zh-CN", "zh-TW", "ja", "ko", "es", "fr", "de", "it", "pt-BR", "ru", "nl", "pl", "tr",
    "ar", "hi", "id", "vi",
);
static CURRENT: AtomicUsize = AtomicUsize::new(0);

fn index(code: &str) -> usize {
    CATALOGS.iter().position(|c| c.code == code).unwrap_or(0)
}

pub fn select(code: &str) {
    CURRENT.store(index(code), Ordering::Relaxed);
}

pub fn t() -> &'static Messages {
    CATALOGS[CURRENT.load(Ordering::Relaxed)].messages()
}

#[derive(Clone, Copy, Debug, serde::Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Reason {
    NoHome,
    AbsolutePath,
    ParentPath,
    ResolvePath,
    SystemPath,
    ExcludedPath,
    NestedPath,
    InvalidCharacters,
    TargetChanged,
    NoParent,
    TargetLink,
    TargetMount,
    TargetName,
    BundlePath,
    NestedMount,
    PermissionDenied,
    NotFound,
    NotFolder,
    Symlink,
    ReadOnly,
    Busy,
    NoSpace,
    TooManyOpen,
    TooLong,
    TrashFailed,
    IoFailed,
}

impl fmt::Display for Reason {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let text = t();
        f.write_str(match self {
            Self::NoHome => &text.no_home,
            Self::AbsolutePath => &text.absolute_path,
            Self::ParentPath => &text.parent_path,
            Self::ResolvePath => &text.resolve_path,
            Self::SystemPath => &text.system_path,
            Self::ExcludedPath => &text.excluded_path,
            Self::NestedPath => &text.nested_path,
            Self::InvalidCharacters => &text.invalid_characters,
            Self::TargetChanged => &text.target_changed,
            Self::NoParent => &text.no_parent,
            Self::TargetLink => &text.target_link,
            Self::TargetMount => &text.target_mount,
            Self::TargetName => &text.target_name,
            Self::BundlePath => &text.bundle_path,
            Self::NestedMount => &text.nested_mount,
            Self::PermissionDenied => &text.permission_denied,
            Self::NotFound => &text.not_found,
            Self::NotFolder => &text.not_folder,
            Self::Symlink => &text.symlink,
            Self::ReadOnly => &text.read_only,
            Self::Busy => &text.busy,
            Self::NoSpace => &text.no_space,
            Self::TooManyOpen => &text.too_many_open,
            Self::TooLong => &text.too_long,
            Self::TrashFailed => &text.trash_failed,
            Self::IoFailed => &text.io_failed,
        })
    }
}

impl std::error::Error for Reason {}

impl Reason {
    pub fn invalid(self) -> io::Error {
        io::Error::new(io::ErrorKind::InvalidInput, self)
    }

    pub fn from_io(error: &io::Error) -> Self {
        if let Some(inner) = error.get_ref() {
            if let Some(reason) = inner.downcast_ref::<Self>() {
                return *reason;
            }
            if inner.is::<trash::Error>() {
                return Self::TrashFailed;
            }
        }
        match error.raw_os_error() {
            Some(libc::EACCES | libc::EPERM) => Self::PermissionDenied,
            Some(libc::ENOENT) => Self::NotFound,
            Some(libc::ENOTDIR) => Self::NotFolder,
            Some(libc::ELOOP) => Self::Symlink,
            Some(libc::EROFS) => Self::ReadOnly,
            Some(libc::EBUSY) => Self::Busy,
            Some(libc::ENOSPC) => Self::NoSpace,
            Some(libc::EMFILE | libc::ENFILE) => Self::TooManyOpen,
            Some(libc::ENAMETOOLONG) => Self::TooLong,
            _ => Self::IoFailed,
        }
    }

    // Preserve errno for diagnostics without exposing untranslated system messages.
    pub fn message(self, code: Option<i32>) -> String {
        match code {
            Some(code) => format!("{self} ({code})"),
            None => self.to_string(),
        }
    }
}

pub fn io_message(error: &io::Error) -> String {
    Reason::from_io(error).message(error.raw_os_error())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn all_native_catalogs_match_the_schema() {
        for catalog in &CATALOGS {
            let _ = catalog.messages();
            let entries: std::collections::HashMap<String, String> =
                serde_json::from_str(catalog.json).unwrap();
            assert!(
                entries.values().all(|value| !value.trim().is_empty()),
                "{}",
                catalog.code
            );
        }
        assert_eq!(CATALOGS[index("zh-TW")].code, "zh-TW");
        assert_eq!(CATALOGS[index("unsupported")].code, "en");
    }

    #[test]
    fn file_errors_use_translated_messages_and_preserve_errno() {
        let err = io::Error::from_raw_os_error(libc::EACCES);
        assert_eq!(
            io_message(&err),
            format!("{} ({})", t().permission_denied, libc::EACCES)
        );
        assert_eq!(io_message(&Reason::SystemPath.invalid()), t().system_path);
    }
}
