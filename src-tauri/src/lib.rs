mod deleter;
mod i18n;
mod menu;
mod models;
mod paths;
mod scanner;

use std::{
    path::Path,
    process::Command,
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc, Mutex, PoisonError,
    },
};

use i18n::{io_message, t};
use models::{DefaultInfo, DeleteEvent, DeleteRequest, PathValidation, ScanEvent, ScanOptions};
use tauri::{async_runtime::spawn_blocking, ipc::Channel, AppHandle, State, Theme};

#[derive(Default)]
struct Operations {
    active: Mutex<Option<Operation>>,
    worker: Mutex<()>,
}

#[derive(Clone)]
enum Operation {
    Scan(Arc<AtomicBool>),
    Delete,
}

struct OperationGuard {
    operations: Arc<Operations>,
    operation: Operation,
}

impl Operations {
    fn begin(self: &Arc<Self>, operation: Operation) -> Result<OperationGuard, String> {
        let mut active = self.active.lock().unwrap_or_else(PoisonError::into_inner);
        match (&*active, &operation) {
            (Some(Operation::Scan(cancel)), Operation::Scan(_)) => {
                cancel.store(true, Ordering::Relaxed);
            }
            (Some(Operation::Scan(_)), Operation::Delete) => {
                return Err(t().wait_scan.clone());
            }
            (Some(Operation::Delete), _) => {
                return Err(t().wait_cleanup.clone());
            }
            (None, _) => {}
        }
        *active = Some(operation.clone());
        Ok(OperationGuard {
            operations: Arc::clone(self),
            operation,
        })
    }

    fn cancel_scan(&self) {
        let active = self.active.lock().unwrap_or_else(PoisonError::into_inner);
        if let Some(Operation::Scan(cancel)) = &*active {
            cancel.store(true, Ordering::Relaxed);
        }
    }
}

impl OperationGuard {
    fn run<T>(self, work: impl FnOnce() -> T) -> T {
        let _disk = self
            .operations
            .worker
            .lock()
            .unwrap_or_else(PoisonError::into_inner);
        work()
    }
}

impl Drop for OperationGuard {
    fn drop(&mut self) {
        let mut active = self
            .operations
            .active
            .lock()
            .unwrap_or_else(PoisonError::into_inner);
        let is_current = match (&*active, &self.operation) {
            (Some(Operation::Scan(current)), Operation::Scan(own)) => Arc::ptr_eq(current, own),
            (Some(Operation::Delete), Operation::Delete) => true,
            _ => false,
        };
        if is_current {
            *active = None;
        }
    }
}

#[tauri::command]
fn get_default_info() -> Result<DefaultInfo, String> {
    let home_dir = paths::home_dir()
        .and_then(|home| home.into_os_string().into_string().ok())
        .ok_or_else(|| t().no_home.clone())?;
    Ok(DefaultInfo {
        home_dir,
        default_root: "~",
    })
}

#[tauri::command]
async fn validate_paths(paths: Vec<String>) -> Result<PathValidation, String> {
    spawn_blocking(move || paths::validate_paths(paths))
        .await
        .map_err(|_| t().validation_failed.clone())
}

#[tauri::command]
async fn start_scan(
    options: ScanOptions,
    on_event: Channel<ScanEvent>,
    operations: State<'_, Arc<Operations>>,
) -> Result<(), String> {
    let cancel = Arc::new(AtomicBool::new(false));
    let operation = operations.begin(Operation::Scan(Arc::clone(&cancel)))?;
    spawn_blocking(move || {
        operation.run(|| {
            scanner::scan(options, &cancel, |event| {
                if on_event.send(event).is_err() {
                    cancel.store(true, Ordering::Relaxed);
                }
            })
        })
    })
    .await
    .map_err(|_| t().scan_failed.clone())?
}

#[tauri::command]
fn cancel_scan(operations: State<'_, Arc<Operations>>) {
    operations.cancel_scan();
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "lowercase")]
enum Appearance {
    System,
    Light,
    Dark,
}

#[tauri::command]
fn set_language(app: AppHandle, language: String) -> Result<(), String> {
    i18n::select(&language);
    menu::build(&app)
        .and_then(|menu| app.set_menu(menu))
        .map(|_| ())
        .map_err(|_| t().menu_failed.clone())
}

#[tauri::command]
fn set_appearance(app: AppHandle, theme: Appearance) {
    app.set_theme(match theme {
        Appearance::System => None,
        Appearance::Light => Some(Theme::Light),
        Appearance::Dark => Some(Theme::Dark),
    });
}

#[tauri::command]
async fn delete_node_modules(
    request: DeleteRequest,
    on_event: Channel<DeleteEvent>,
    operations: State<'_, Arc<Operations>>,
) -> Result<(), String> {
    let operation = operations.begin(Operation::Delete)?;
    spawn_blocking(move || {
        operation.run(|| {
            deleter::delete(request, |event| {
                let _ = on_event.send(event);
            });
        })
    })
    .await
    .map_err(|_| t().cleanup_failed.clone())
}

#[tauri::command]
async fn reveal_in_finder(path: String) -> Result<(), String> {
    spawn_blocking(move || {
        let path = paths::absolute_path(Path::new(&path)).map_err(|error| io_message(&error))?;
        let _directory = paths::open_absolute_dir(&path).map_err(|error| io_message(&error))?;
        let opened = Command::new("/usr/bin/open")
            .arg("-R")
            .arg(&path)
            .status()
            .map_err(|_| t().reveal_failed.clone())?;
        if opened.success() {
            Ok(())
        } else {
            Err(t().reveal_failed.clone())
        }
    })
    .await
    .map_err(|_| t().reveal_failed.clone())?
}

pub fn run() {
    tauri::Builder::default()
        .manage(Arc::new(Operations::default()))
        .plugin(tauri_plugin_dialog::init())
        .menu(menu::build)
        .on_menu_event(menu::dispatch)
        .invoke_handler(tauri::generate_handler![
            get_default_info,
            validate_paths,
            start_scan,
            cancel_scan,
            set_appearance,
            set_language,
            delete_node_modules,
            reveal_in_finder
        ])
        .run(tauri::generate_context!())
        .expect("failed to launch NodeModulesCleaner");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn superseded_scan_cannot_release_the_current_operation() {
        let operations = Arc::new(Operations::default());
        let original = Arc::new(AtomicBool::new(false));
        let replacement = Arc::new(AtomicBool::new(false));
        let original_guard = operations
            .begin(Operation::Scan(Arc::clone(&original)))
            .unwrap();
        let replacement_guard = operations
            .begin(Operation::Scan(Arc::clone(&replacement)))
            .unwrap();
        assert!(original.load(Ordering::Relaxed));
        assert!(!replacement.load(Ordering::Relaxed));

        drop(original_guard);
        assert!(operations.begin(Operation::Delete).is_err());
        operations.cancel_scan();
        assert!(replacement.load(Ordering::Relaxed));

        drop(replacement_guard);
        let _deletion = operations.begin(Operation::Delete).unwrap();
        assert!(operations.begin(Operation::Scan(original)).is_err());
    }
}
