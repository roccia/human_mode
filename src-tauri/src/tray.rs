use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager, PhysicalPosition,
};

use crate::commands;

const TRAY_WINDOW_WIDTH: f64 = 280.0;
const TRAY_WINDOW_HEIGHT: f64 = 214.0;

pub(crate) fn setup_tray(app: &mut tauri::App) -> tauri::Result<()> {
    let open_item = MenuItem::with_id(app, "open", "Open Human Mode", true, None::<&str>)?;
    let pause_item = MenuItem::with_id(app, "pause15", "Pause 15 min", true, None::<&str>)?;
    let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&open_item, &pause_item, &quit_item])?;

    let mut tray = TrayIconBuilder::new()
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "open" => {
                let _ = commands::show_main_window(app);
            }
            "pause15" => {
                let _ = commands::pause_guard(app);
            }
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                position,
                ..
            } = event
            {
                toggle_tray_window(tray.app_handle(), position);
            }
        });

    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }

    tray.build(app)?;
    Ok(())
}

fn toggle_tray_window(app: &tauri::AppHandle, click_position: PhysicalPosition<f64>) {
    let Some(window) = app.get_webview_window("tray") else {
        return;
    };

    if window.is_visible().unwrap_or(false) {
        let _ = window.hide();
        return;
    }

    position_tray_window(&window, click_position);
    let _ = window.show();
    let _ = window.set_focus();
}

fn position_tray_window(window: &tauri::WebviewWindow, click_position: PhysicalPosition<f64>) {
    let scale_factor = window.scale_factor().unwrap_or(1.0);
    let width = TRAY_WINDOW_WIDTH * scale_factor;
    let height = TRAY_WINDOW_HEIGHT * scale_factor;
    let mut x = click_position.x - width + 18.0;
    let mut y = click_position.y + 8.0;

    if let Ok(Some(monitor)) = window.current_monitor() {
        let work_area = monitor.work_area();
        let left = work_area.position.x as f64;
        let top = work_area.position.y as f64;
        let right = left + work_area.size.width as f64;
        let bottom = top + work_area.size.height as f64;

        x = x.clamp(left + 8.0, right - width - 8.0);
        if y + height > bottom {
            y = click_position.y - height - 8.0;
        }
        y = y.clamp(top + 8.0, bottom - height - 8.0);
    }

    let _ = window.set_position(PhysicalPosition::new(x, y));
}
