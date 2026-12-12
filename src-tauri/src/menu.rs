use crate::i18n::t;
use tauri::{
    menu::{Menu, MenuBuilder, MenuEvent, MenuItem, MenuItemBuilder, SubmenuBuilder},
    AppHandle, Emitter, Manager, Wry,
};

pub fn build(app: &AppHandle) -> tauri::Result<Menu<Wry>> {
    let text = t();
    let application = SubmenuBuilder::new(app, "NodeModulesCleaner")
        .about_with_text(&text.about, None)
        .separator()
        .item(&action(app, "settings", &text.settings, "CmdOrCtrl+Comma")?)
        .separator()
        .services_with_text(&text.services)
        .separator()
        .hide_with_text(&text.hide)
        .hide_others_with_text(&text.hide_others)
        .show_all_with_text(&text.show_all)
        .separator()
        .quit_with_text(&text.quit)
        .build()?;
    let file = SubmenuBuilder::new(app, &text.file)
        .item(&action(app, "choose", &text.choose, "CmdOrCtrl+O")?)
        .item(&action(app, "path", &text.path, "CmdOrCtrl+L")?)
        .separator()
        .close_window_with_text(&text.close)
        .build()?;
    let edit = SubmenuBuilder::new(app, &text.edit)
        .undo_with_text(&text.undo)
        .redo_with_text(&text.redo)
        .separator()
        .cut_with_text(&text.cut)
        .copy_with_text(&text.copy)
        .paste_with_text(&text.paste)
        .item(&action(app, "select-all", &text.select_all, "CmdOrCtrl+A")?)
        .separator()
        .item(&action(app, "find", &text.find, "CmdOrCtrl+F")?)
        .build()?;
    let scan = SubmenuBuilder::new(app, &text.scan)
        .item(&action(app, "scan-view", &text.scan_view, "CmdOrCtrl+1")?)
        .separator()
        .item(&action(
            app,
            "scan-targets",
            &text.scan_targets,
            "CmdOrCtrl+R",
        )?)
        .item(&action(
            app,
            "scan-home",
            &text.scan_home,
            "CmdOrCtrl+Shift+R",
        )?)
        .build()?;
    let window = SubmenuBuilder::new(app, &text.window)
        .minimize_with_text(&text.minimize)
        .maximize_with_text(&text.zoom)
        .fullscreen_with_text(&text.full_screen)
        .separator()
        .bring_all_to_front_with_text(&text.bring_to_front)
        .build()?;
    let menu = MenuBuilder::new(app)
        .items(&[&application, &file, &edit, &scan, &window])
        .build()?;
    #[cfg(target_os = "macos")]
    window.set_as_windows_menu_for_nsapp()?;
    Ok(menu)
}

fn action(app: &AppHandle, id: &str, label: &str, keys: &str) -> tauri::Result<MenuItem<Wry>> {
    MenuItemBuilder::with_id(id, label)
        .accelerator(keys)
        .build(app)
}

pub fn dispatch(app: &AppHandle, event: MenuEvent) {
    let action = event.id().as_ref();
    if matches!(
        action,
        "settings"
            | "scan-view"
            | "choose"
            | "path"
            | "find"
            | "scan-targets"
            | "scan-home"
            | "select-all"
    ) {
        if let Some(window) = app.get_webview_window("main") {
            if window.is_minimized().unwrap_or(false) {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
            let _ = window.emit("node-modules-cleaner-menu", action);
        }
    }
}
