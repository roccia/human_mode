use std::collections::{BTreeMap, HashSet};

use sysinfo::System;

use crate::{
    domain::{BrowserTabCloseResult, BrowserTabHit, BrowserTabScan},
    matching::match_web_target,
};

#[cfg(target_os = "macos")]
use crate::platform::macos::{is_automation_permission_error, is_macos_app_running, run_osascript};

#[cfg(target_os = "macos")]
pub(crate) fn scan_browser_tabs() -> BrowserTabScan {
    let mut system = System::new_all();
    system.refresh_all();

    let browsers = [
        BrowserScript::chromium("Google Chrome"),
        BrowserScript::chromium("Microsoft Edge"),
        BrowserScript::chromium("Brave Browser"),
        BrowserScript::chromium("Arc"),
        BrowserScript::safari("Safari"),
    ];
    let mut hits = Vec::new();
    let mut scanned_browsers = Vec::new();
    let mut errors = Vec::new();
    let mut permission_required = false;

    for browser in browsers {
        // Only ask running browsers for tabs. This avoids launching apps and reduces
        // macOS Automation prompts for browsers the user is not currently using.
        if !is_macos_app_running(browser.app_name, &system) {
            continue;
        }

        match run_osascript(browser.script) {
            Ok(output) => {
                scanned_browsers.push(browser.app_name.to_string());
                hits.extend(parse_browser_tabs(browser.app_name, &output));
            }
            Err(error) => {
                if is_automation_permission_error(&error) {
                    permission_required = true;
                }
                errors.push(format!("{}: {}", browser.app_name, error));
            }
        }
    }

    BrowserTabScan {
        hits,
        scanned_browsers,
        errors,
        permission_required,
        unsupported: false,
    }
}

#[cfg(not(target_os = "macos"))]
pub(crate) fn scan_browser_tabs() -> BrowserTabScan {
    BrowserTabScan {
        unsupported: true,
        ..BrowserTabScan::default()
    }
}

#[cfg(target_os = "macos")]
struct BrowserScript {
    app_name: &'static str,
    script: &'static str,
}

#[cfg(target_os = "macos")]
impl BrowserScript {
    fn chromium(app_name: &'static str) -> Self {
        let script = match app_name {
            "Google Chrome" => CHROME_TABS_SCRIPT,
            "Microsoft Edge" => EDGE_TABS_SCRIPT,
            "Brave Browser" => BRAVE_TABS_SCRIPT,
            "Arc" => ARC_TABS_SCRIPT,
            _ => CHROME_TABS_SCRIPT,
        };

        Self { app_name, script }
    }

    fn safari(app_name: &'static str) -> Self {
        Self {
            app_name,
            script: SAFARI_TABS_SCRIPT,
        }
    }
}

pub(crate) fn parse_browser_tabs(browser: &str, output: &str) -> Vec<BrowserTabHit> {
    output
        .lines()
        .filter_map(|line| {
            let (url, title) = line.split_once('\t').unwrap_or((line, ""));
            let target = match_web_target(url)?;

            Some(BrowserTabHit {
                browser: browser.to_string(),
                title: title.to_string(),
                url: url.to_string(),
                matched_domain: target.1.to_string(),
                tool_id: target.0.id.to_string(),
                tool_label: target.0.label.to_string(),
            })
        })
        .collect()
}

pub(crate) fn target_browser_tab_hits<'a>(
    hits: &'a [BrowserTabHit],
    web_ids: &HashSet<String>,
) -> Vec<&'a BrowserTabHit> {
    hits.iter()
        .filter(|hit| web_ids.contains(&hit.tool_id))
        .collect()
}

#[cfg(target_os = "macos")]
pub(crate) fn close_browser_tabs_for_web_ids(web_ids: Vec<String>) -> BrowserTabCloseResult {
    let web_ids = web_ids.into_iter().collect::<HashSet<_>>();
    if web_ids.is_empty() {
        return BrowserTabCloseResult::default();
    }

    let scan = scan_browser_tabs();
    let mut result = BrowserTabCloseResult {
        errors: scan.errors.clone(),
        unsupported: scan.unsupported,
        ..BrowserTabCloseResult::default()
    };

    let mut by_browser = BTreeMap::<String, Vec<String>>::new();
    for hit in target_browser_tab_hits(&scan.hits, &web_ids) {
        by_browser
            .entry(hit.browser.clone())
            .or_default()
            .push(hit.url.clone());
    }

    for (browser, mut urls) in by_browser {
        urls.sort();
        urls.dedup();

        // Close only exact URLs observed in the scan. A domain-wide close would be
        // easier, but it risks shutting unrelated tabs that merely share a host.
        match run_osascript(&build_close_tabs_script(&browser, &urls)) {
            Ok(output) => {
                result.closed_tabs += output.trim().parse::<usize>().unwrap_or(urls.len());
            }
            Err(error) => {
                result.errors.push(format!("{browser}: {error}"));
            }
        }
    }

    result
}

#[cfg(not(target_os = "macos"))]
pub(crate) fn close_browser_tabs_for_web_ids(_web_ids: Vec<String>) -> BrowserTabCloseResult {
    BrowserTabCloseResult {
        unsupported: true,
        ..BrowserTabCloseResult::default()
    }
}

pub(crate) fn build_close_tabs_script(browser: &str, urls: &[String]) -> String {
    let condition = if urls.is_empty() {
        "false".to_string()
    } else {
        urls.iter()
            .map(|url| {
                format!(
                    "currentUrl is equal to \"{}\"",
                    escape_apple_script_text(url)
                )
            })
            .collect::<Vec<_>>()
            .join(" or ")
    };

    format!(
        r#"
set closedCount to 0
tell application "{}"
  repeat with currentWindow in windows
    repeat with tabIndex from (count of tabs of currentWindow) to 1 by -1
      set currentTab to tab tabIndex of currentWindow
      set currentUrl to URL of currentTab as text
      if {} then
        close currentTab
        set closedCount to closedCount + 1
      end if
    end repeat
  end repeat
end tell
return closedCount
"#,
        escape_apple_script_text(browser),
        condition
    )
}

fn escape_apple_script_text(value: &str) -> String {
    value.replace('\\', "\\\\").replace('"', "\\\"")
}

#[cfg(target_os = "macos")]
const CHROME_TABS_SCRIPT: &str = r#"
set output to ""
tell application "Google Chrome"
  repeat with currentWindow in windows
    repeat with currentTab in tabs of currentWindow
      set output to output & (URL of currentTab as text) & "	" & (title of currentTab as text) & linefeed
    end repeat
  end repeat
end tell
return output
"#;

#[cfg(target_os = "macos")]
const EDGE_TABS_SCRIPT: &str = r#"
set output to ""
tell application "Microsoft Edge"
  repeat with currentWindow in windows
    repeat with currentTab in tabs of currentWindow
      set output to output & (URL of currentTab as text) & "	" & (title of currentTab as text) & linefeed
    end repeat
  end repeat
end tell
return output
"#;

#[cfg(target_os = "macos")]
const BRAVE_TABS_SCRIPT: &str = r#"
set output to ""
tell application "Brave Browser"
  repeat with currentWindow in windows
    repeat with currentTab in tabs of currentWindow
      set output to output & (URL of currentTab as text) & "	" & (title of currentTab as text) & linefeed
    end repeat
  end repeat
end tell
return output
"#;

#[cfg(target_os = "macos")]
const ARC_TABS_SCRIPT: &str = r#"
set output to ""
tell application "Arc"
  repeat with currentWindow in windows
    repeat with currentTab in tabs of currentWindow
      set output to output & (URL of currentTab as text) & "	" & (title of currentTab as text) & linefeed
    end repeat
  end repeat
end tell
return output
"#;

#[cfg(target_os = "macos")]
const SAFARI_TABS_SCRIPT: &str = r#"
set output to ""
tell application "Safari"
  repeat with currentWindow in windows
    repeat with currentTab in tabs of currentWindow
      set output to output & (URL of currentTab as text) & "	" & (name of currentTab as text) & linefeed
    end repeat
  end repeat
end tell
return output
"#;

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use crate::domain::BrowserTabHit;

    use super::{build_close_tabs_script, target_browser_tab_hits};

    #[test]
    fn selects_browser_tabs_by_web_target_id() {
        let hits = vec![
            BrowserTabHit {
                browser: "Google Chrome".to_string(),
                title: "DeepSeek".to_string(),
                url: "https://deepseek.com/chat".to_string(),
                matched_domain: "deepseek.com".to_string(),
                tool_id: "deepseek".to_string(),
                tool_label: "DeepSeek".to_string(),
            },
            BrowserTabHit {
                browser: "Google Chrome".to_string(),
                title: "Docs".to_string(),
                url: "https://example.com".to_string(),
                matched_domain: "example.com".to_string(),
                tool_id: "docs".to_string(),
                tool_label: "Docs".to_string(),
            },
        ];
        let web_ids = HashSet::from(["deepseek".to_string()]);

        let selected = target_browser_tab_hits(&hits, &web_ids);

        assert_eq!(selected.len(), 1);
        assert_eq!(selected[0].url, "https://deepseek.com/chat");
    }

    #[test]
    fn builds_close_tabs_script_with_exact_url_match() {
        let script = build_close_tabs_script(
            "Google Chrome",
            &["https://deepseek.com/chat?quoted=\"yes\"".to_string()],
        );

        assert!(script.contains("tell application \"Google Chrome\""));
        assert!(script
            .contains("currentUrl is equal to \"https://deepseek.com/chat?quoted=\\\"yes\\\"\""));
        assert!(script.contains("close currentTab"));
    }
}
