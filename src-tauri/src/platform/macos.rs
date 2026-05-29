use std::process::Command;

use sysinfo::System;

use crate::matching::os_to_string;

pub(crate) fn run_osascript(script: &str) -> Result<String, String> {
    let output = Command::new("osascript")
        .arg("-e")
        .arg(script)
        .output()
        .map_err(|error| error.to_string())?;

    if output.status.success() {
        Ok(String::from_utf8_lossy(&output.stdout).into_owned())
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        if stderr.is_empty() {
            Err(format!("osascript exited with {}", output.status))
        } else {
            Err(stderr)
        }
    }
}

pub(crate) fn is_macos_app_running(app_name: &str, system: &System) -> bool {
    let app_path_part = format!("/{app_name}.app/").to_lowercase();
    let app_name_lower = app_name.to_lowercase();

    system.processes().values().any(|process| {
        let name = os_to_string(process.name()).to_lowercase();
        let executable = process
            .exe()
            .map(|path| path.display().to_string().to_lowercase())
            .unwrap_or_default();

        name == app_name_lower || executable.contains(&app_path_part)
    })
}

pub(crate) fn is_automation_permission_error(error: &str) -> bool {
    let lower = error.to_lowercase();
    lower.contains("not authorized")
        || lower.contains("not allowed")
        || lower.contains("assistive access")
        || lower.contains("-1743")
        || lower.contains("automation")
}

pub(crate) fn read_user_idle_seconds() -> Option<u64> {
    let output = Command::new("ioreg")
        .args(["-c", "IOHIDSystem"])
        .output()
        .ok()?;

    if !output.status.success() {
        return None;
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let line = stdout.lines().find(|line| line.contains("HIDIdleTime"))?;
    let value = line
        .split('=')
        .nth(1)?
        .trim()
        .chars()
        .filter(|character| character.is_ascii_digit())
        .collect::<String>()
        .parse::<u64>()
        .ok()?;

    Some(value / 1_000_000_000)
}
