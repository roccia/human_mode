import { invoke } from "@tauri-apps/api/core";

export function openMainWindow() {
  return invoke<void>("open_main_window");
}

export function pauseGuardFromTray() {
  return invoke<void>("pause_guard_from_tray");
}

export function hideTrayPopover() {
  return invoke<void>("hide_tray_popover");
}

export function quitApp() {
  return invoke<void>("quit_app");
}
