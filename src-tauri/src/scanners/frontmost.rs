use crate::domain::FrontmostContext;

#[cfg(target_os = "macos")]
use crate::platform::macos::{
    is_automation_permission_error, read_user_idle_seconds, run_osascript,
};

#[cfg(target_os = "macos")]
pub(crate) fn get_frontmost_context() -> FrontmostContext {
    match run_osascript(FRONTMOST_APP_SCRIPT) {
        Ok(output) => {
            let mut parts = output.trim_end().splitn(2, '\t');
            FrontmostContext {
                app_name: parts.next().unwrap_or_default().to_string(),
                window_title: parts.next().unwrap_or_default().to_string(),
                idle_seconds: read_user_idle_seconds(),
                permission_required: false,
                unsupported: false,
                error: None,
            }
        }
        Err(error) => FrontmostContext {
            app_name: String::new(),
            window_title: String::new(),
            idle_seconds: read_user_idle_seconds(),
            permission_required: is_automation_permission_error(&error),
            unsupported: false,
            error: Some(error),
        },
    }
}

#[cfg(not(target_os = "macos"))]
pub(crate) fn get_frontmost_context() -> FrontmostContext {
    FrontmostContext {
        unsupported: true,
        ..FrontmostContext::default()
    }
}

#[cfg(target_os = "macos")]
const FRONTMOST_APP_SCRIPT: &str = r#"
tell application "System Events"
  set frontApp to first application process whose frontmost is true
  set appName to name of frontApp
  set windowTitle to ""
  try
    set windowTitle to name of front window of frontApp
  end try
end tell
return appName & "	" & windowTitle
"#;
