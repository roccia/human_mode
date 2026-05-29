mod catalog;
mod commands;
mod domain;
mod matching;
mod monitor;
mod platform;
mod scanners;
mod tray;

use monitor::{start_monitor, MonitorState};
use tauri::WindowEvent;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let monitor_state = MonitorState::default();

    tauri::Builder::default()
        .manage(monitor_state.clone())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .setup(move |app| {
            tray::setup_tray(app)?;
            start_monitor(app.handle().clone(), monitor_state.clone());
            Ok(())
        })
        .on_window_event(|window, event| match event {
            WindowEvent::CloseRequested { api, .. } => {
                api.prevent_close();
                let _ = window.hide();
            }
            WindowEvent::Focused(false) if window.label() == "tray" => {
                let _ = window.hide();
            }
            _ => {}
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_rules,
            commands::get_monitor_snapshot,
            commands::refresh_monitor_snapshot,
            commands::set_fast_browser_scan,
            commands::terminate_process,
            commands::close_browser_tabs,
            commands::open_main_window,
            commands::pause_guard_from_tray,
            commands::hide_tray_popover,
            commands::quit_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::{
        catalog::RULES,
        matching::{extract_host, host_matches_domain, is_local_model_process, match_web_target},
        scanners::installed::ai_extension_label,
    };

    #[test]
    fn matches_domain_and_subdomain() {
        assert!(host_matches_domain("chat.deepseek.com", "deepseek.com"));
        assert!(host_matches_domain("deepseek.com", "deepseek.com"));
        assert!(!host_matches_domain("notdeepseek.com", "deepseek.com"));
    }

    #[test]
    fn extracts_browser_url_host() {
        assert_eq!(
            extract_host("https://chatgpt.com/c/123").as_deref(),
            Some("chatgpt.com")
        );
        assert_eq!(
            extract_host("https://user@example.com:443/path").as_deref(),
            Some("example.com")
        );
    }

    #[test]
    fn maps_urls_to_web_targets() {
        let matched = match_web_target("https://gemini.google.com/app").unwrap();
        assert_eq!(matched.0.id, "gemini");
        assert_eq!(matched.1, "gemini.google.com");
    }

    #[test]
    fn identifies_ai_vscode_extensions() {
        assert_eq!(
            ai_extension_label("github.copilot-1.307.0").as_deref(),
            Some("GitHub Copilot")
        );
        assert_eq!(
            ai_extension_label("continue.continue-1.2.3").as_deref(),
            Some("Continue")
        );
        assert!(ai_extension_label("ms-python.python-2026.1.0").is_none());
    }

    #[test]
    fn identifies_local_model_processes() {
        assert!(is_local_model_process(
            "ollama",
            "/usr/local/bin/ollama",
            "ollama serve"
        ));
        assert!(is_local_model_process(
            "LM Studio",
            "/Applications/LM Studio.app/Contents/MacOS/LM Studio",
            ""
        ));
        assert!(!is_local_model_process(
            "node",
            "/usr/bin/node",
            "node vite"
        ));
    }

    #[test]
    fn catalog_matchers_are_macos_only() {
        for rule in RULES {
            for matcher in rule.matchers {
                assert!(
                    !matcher.ends_with(".exe"),
                    "{} includes non-macOS matcher {}",
                    rule.id,
                    matcher
                );
            }
        }
    }
}
