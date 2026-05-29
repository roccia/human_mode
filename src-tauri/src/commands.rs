use sysinfo::{Pid, Signal, System};
use tauri::{AppHandle, Emitter, Manager};

use crate::{
    catalog::RULES,
    domain::{BrowserTabCloseResult, TargetRule},
    monitor::{self, MonitorSnapshot, MonitorState},
    scanners::close_browser_tabs_for_web_ids,
};

#[tauri::command]
pub(crate) fn get_rules() -> Vec<TargetRule> {
    RULES.to_vec()
}

#[tauri::command]
pub(crate) fn get_monitor_snapshot(state: tauri::State<'_, MonitorState>) -> MonitorSnapshot {
    state.snapshot()
}

#[tauri::command]
pub(crate) fn refresh_monitor_snapshot(app: AppHandle) -> Result<MonitorSnapshot, String> {
    monitor::refresh_snapshot(&app)
}

#[tauri::command]
pub(crate) fn set_fast_browser_scan(state: tauri::State<'_, MonitorState>, enabled: bool) {
    state.set_fast_browser_scan(enabled);
}

#[tauri::command]
pub(crate) fn terminate_process(pid: u32) -> Result<(), String> {
    if pid == std::process::id() {
        return Err("Human Mode refused to close itself. Nice try.".to_string());
    }

    let mut system = System::new_all();
    system.refresh_all();

    let Some(process) = system.process(Pid::from_u32(pid)) else {
        return Err("That process is already gone.".to_string());
    };

    if process
        .kill_with(Signal::Term)
        .unwrap_or_else(|| process.kill())
    {
        Ok(())
    } else {
        Err(format!("Could not close process {pid}."))
    }
}

#[tauri::command]
pub(crate) fn close_browser_tabs(web_ids: Vec<String>) -> BrowserTabCloseResult {
    close_browser_tabs_for_web_ids(web_ids)
}

#[tauri::command]
pub(crate) fn open_main_window(app: AppHandle) -> Result<(), String> {
    show_main_window(&app)?;
    hide_tray_window(&app);
    Ok(())
}

#[tauri::command]
pub(crate) fn pause_guard_from_tray(app: AppHandle) -> Result<(), String> {
    pause_guard(&app)?;
    hide_tray_window(&app);
    Ok(())
}

#[tauri::command]
pub(crate) fn hide_tray_popover(app: AppHandle) {
    hide_tray_window(&app);
}

#[tauri::command]
pub(crate) fn quit_app(app: AppHandle) {
    app.exit(0);
}

pub(crate) fn show_main_window(app: &AppHandle) -> Result<(), String> {
    let Some(window) = app.get_webview_window("main") else {
        return Err("Main window is not available.".to_string());
    };

    window.unminimize().map_err(|error| error.to_string())?;
    window.show().map_err(|error| error.to_string())?;
    window.set_focus().map_err(|error| error.to_string())
}

pub(crate) fn pause_guard(app: &AppHandle) -> Result<(), String> {
    app.emit("tray-pause-guard", 15_u32)
        .map_err(|error| error.to_string())
}

fn hide_tray_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("tray") {
        let _ = window.hide();
    }
}
