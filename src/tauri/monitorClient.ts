import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { BrowserTabCloseResult, MonitorSnapshot } from "../domain/monitor";

const MONITOR_EVENT = "monitor-snapshot";

export function getMonitorSnapshot() {
  return invoke<MonitorSnapshot>("get_monitor_snapshot");
}

export function refreshMonitorSnapshot() {
  return invoke<MonitorSnapshot>("refresh_monitor_snapshot");
}

export function setFastBrowserScan(enabled: boolean) {
  return invoke<void>("set_fast_browser_scan", { enabled });
}

export function terminateProcess(pid: number) {
  return invoke("terminate_process", { pid });
}

export function closeBrowserTabs(webIds: string[]) {
  return invoke<BrowserTabCloseResult>("close_browser_tabs", { webIds });
}

export function listenMonitorSnapshot(onSnapshot: (snapshot: MonitorSnapshot) => void) {
  return listen<MonitorSnapshot>(MONITOR_EVENT, (event) => onSnapshot(event.payload));
}
