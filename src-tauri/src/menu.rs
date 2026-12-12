use tauri::{
    menu::{Menu, MenuBuilder, MenuEvent, MenuItem, MenuItemBuilder, SubmenuBuilder},
    AppHandle, Emitter, Manager, Wry,
};

pub fn build(app: &AppHandle) -> tauri::Result<Menu<Wry>> {
    let application = SubmenuBuilder::new(app, "NodeClean")
        .about_with_text("关于 NodeClean", None)
        .separator()
        .item(&action(app, "settings", "设置…", "CmdOrCtrl+Comma")?)
        .separator()
        .services()
        .separator()
        .hide_with_text("隐藏 NodeClean")
        .hide_others_with_text("隐藏其他")
        .show_all_with_text("全部显示")
        .separator()
        .quit_with_text("退出 NodeClean")
        .build()?;
    let file = SubmenuBuilder::new(app, "文件")
        .item(&action(app, "choose", "选择文件夹…", "CmdOrCtrl+O")?)
        .item(&action(app, "path", "输入路径", "CmdOrCtrl+L")?)
        .separator()
        .close_window_with_text("关闭窗口")
        .build()?;
    let edit = SubmenuBuilder::new(app, "编辑")
        .undo_with_text("撤销")
        .redo_with_text("重做")
        .separator()
        .cut_with_text("剪切")
        .copy_with_text("复制")
        .paste_with_text("粘贴")
        .item(&action(app, "select-all", "全选", "CmdOrCtrl+A")?)
        .separator()
        .item(&action(app, "find", "查找项目", "CmdOrCtrl+F")?)
        .build()?;
    let scan = SubmenuBuilder::new(app, "扫描")
        .item(&action(app, "scan-view", "显示扫描页面", "CmdOrCtrl+1")?)
        .separator()
        .item(&action(app, "scan-targets", "扫描目标列表", "CmdOrCtrl+R")?)
        .item(&action(
            app,
            "scan-home",
            "扫描主目录",
            "CmdOrCtrl+Shift+R",
        )?)
        .build()?;
    let window = SubmenuBuilder::new(app, "窗口")
        .minimize_with_text("最小化")
        .maximize_with_text("缩放")
        .fullscreen_with_text("进入全屏幕")
        .separator()
        .bring_all_to_front_with_text("前置全部窗口")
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
            let _ = window.emit("nodeclean-menu", action);
        }
    }
}
