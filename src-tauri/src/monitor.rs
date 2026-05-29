use serde::Serialize;
use std::{
    sync::{Arc, RwLock},
    time::{Duration, Instant, SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Emitter, Manager};

use super::{
    domain::{BrowserTabScan, FrontmostContext, ProcessHit, ToolDiscovery},
    scanners::{get_frontmost_context, scan_browser_tabs, scan_installed_tools, scan_processes},
};

const MONITOR_EVENT: &str = "monitor-snapshot";
const PROCESS_SCAN_INTERVAL: Duration = Duration::from_secs(5);
const BROWSER_SCAN_INTERVAL_NORMAL: Duration = Duration::from_secs(20);
const BROWSER_SCAN_INTERVAL_FAST: Duration = Duration::from_secs(5);
const INSTALLED_SCAN_INTERVAL: Duration = Duration::from_secs(90);

#[derive(Clone, Default, Serialize)]
pub(crate) struct MonitorTimings {
    process_ms: u128,
    browser_ms: u128,
    installed_ms: u128,
    frontmost_ms: u128,
}

#[derive(Clone, Serialize)]
pub(crate) struct MonitorSnapshot {
    tools: Vec<ToolDiscovery>,
    hits: Vec<ProcessHit>,
    browser_scan: BrowserTabScan,
    frontmost: FrontmostContext,
    timings: MonitorTimings,
    updated_at_ms: u128,
}

impl Default for MonitorSnapshot {
    fn default() -> Self {
        Self {
            tools: Vec::new(),
            hits: Vec::new(),
            browser_scan: BrowserTabScan::default(),
            frontmost: FrontmostContext::default(),
            timings: MonitorTimings::default(),
            updated_at_ms: now_ms(),
        }
    }
}

#[derive(Clone, Default)]
pub(crate) struct MonitorState {
    inner: Arc<RwLock<MonitorSnapshot>>,
    config: Arc<RwLock<MonitorConfig>>,
}

#[derive(Clone, Default)]
struct MonitorConfig {
    fast_browser_scan: bool,
}

impl MonitorState {
    pub(crate) fn snapshot(&self) -> MonitorSnapshot {
        self.inner
            .read()
            .map(|snapshot| snapshot.clone())
            .unwrap_or_default()
    }

    pub(crate) fn set_fast_browser_scan(&self, enabled: bool) {
        if let Ok(mut config) = self.config.write() {
            config.fast_browser_scan = enabled;
        }
    }

    fn browser_scan_interval(&self) -> Duration {
        if self
            .config
            .read()
            .map(|config| config.fast_browser_scan)
            .unwrap_or(false)
        {
            BROWSER_SCAN_INTERVAL_FAST
        } else {
            BROWSER_SCAN_INTERVAL_NORMAL
        }
    }

    fn replace(&self, next: MonitorSnapshot) -> bool {
        let Ok(mut current) = self.inner.write() else {
            return false;
        };

        let changed = observations_changed(&current, &next);
        *current = next;
        changed
    }
}

pub(crate) fn start_monitor(app: AppHandle, state: MonitorState) {
    tauri::async_runtime::spawn(async move {
        let mut last_process_scan = Instant::now() - PROCESS_SCAN_INTERVAL;
        let mut last_browser_scan = Instant::now() - BROWSER_SCAN_INTERVAL_NORMAL;
        let mut last_installed_scan = Instant::now() - INSTALLED_SCAN_INTERVAL;

        loop {
            let now = Instant::now();
            let browser_scan_interval = state.browser_scan_interval();
            let include_process = now.duration_since(last_process_scan) >= PROCESS_SCAN_INTERVAL;
            let include_browser = now.duration_since(last_browser_scan) >= browser_scan_interval;
            let include_installed =
                now.duration_since(last_installed_scan) >= INSTALLED_SCAN_INTERVAL;

            if include_process || include_browser || include_installed {
                if include_process {
                    last_process_scan = now;
                }
                if include_browser {
                    last_browser_scan = now;
                }
                if include_installed {
                    last_installed_scan = now;
                }

                let previous = state.snapshot();
                // Process and AppleScript scans can block for tens or hundreds of ms.
                // Keep that work off the Tauri event loop so window and tray UI stay responsive.
                let scan_result = tauri::async_runtime::spawn_blocking(move || {
                    collect_snapshot(
                        previous,
                        include_process,
                        include_browser,
                        include_installed,
                    )
                })
                .await;

                if let Ok(snapshot) = scan_result {
                    if state.replace(snapshot.clone()) {
                        let _ = app.emit(MONITOR_EVENT, snapshot);
                    }
                }
            }

            tokio::time::sleep(Duration::from_secs(1)).await;
        }
    });
}

pub(crate) fn refresh_snapshot(app: &AppHandle) -> Result<MonitorSnapshot, String> {
    let state = app.state::<MonitorState>();
    let previous = state.snapshot();
    let snapshot = collect_snapshot(previous, true, true, true);
    state.replace(snapshot.clone());
    app.emit(MONITOR_EVENT, snapshot.clone())
        .map_err(|error| error.to_string())?;
    Ok(snapshot)
}

fn collect_snapshot(
    previous: MonitorSnapshot,
    include_process: bool,
    include_browser: bool,
    include_installed: bool,
) -> MonitorSnapshot {
    let mut timings = MonitorTimings::default();

    let tools = if include_installed {
        let started = Instant::now();
        let tools = scan_installed_tools();
        timings.installed_ms = started.elapsed().as_millis();
        tools
    } else {
        previous.tools
    };

    let (hits, frontmost) = if include_process {
        let process_started = Instant::now();
        let hits = scan_processes().unwrap_or_default();
        timings.process_ms = process_started.elapsed().as_millis();

        let frontmost_started = Instant::now();
        let frontmost = get_frontmost_context();
        timings.frontmost_ms = frontmost_started.elapsed().as_millis();
        (hits, frontmost)
    } else {
        (previous.hits, previous.frontmost)
    };

    let browser_scan = if include_browser {
        let started = Instant::now();
        let browser_scan = scan_browser_tabs();
        timings.browser_ms = started.elapsed().as_millis();
        browser_scan
    } else {
        previous.browser_scan
    };

    MonitorSnapshot {
        tools,
        hits,
        browser_scan,
        frontmost,
        timings,
        updated_at_ms: now_ms(),
    }
}

fn observations_changed(current: &MonitorSnapshot, next: &MonitorSnapshot) -> bool {
    current.tools != next.tools
        || current.hits != next.hits
        || current.browser_scan != next.browser_scan
        || current.frontmost != next.frontmost
}

fn now_ms() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis())
        .unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn browser_scan_interval_switches_to_fast_mode() {
        let state = MonitorState::default();

        assert_eq!(state.browser_scan_interval(), BROWSER_SCAN_INTERVAL_NORMAL);

        state.set_fast_browser_scan(true);

        assert_eq!(state.browser_scan_interval(), BROWSER_SCAN_INTERVAL_FAST);
    }
}
