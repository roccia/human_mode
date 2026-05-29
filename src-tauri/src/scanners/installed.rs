use std::{
    env, fs,
    path::{Path, PathBuf},
};

use crate::{
    catalog::RULES,
    domain::{RuleKind, TargetRule, ToolDiscovery},
};

pub(crate) fn scan_installed_tools() -> Vec<ToolDiscovery> {
    let mut discoveries: Vec<ToolDiscovery> = RULES
        .iter()
        .map(|rule| {
            let install_detail = find_installed_tool(rule);
            let installed = install_detail.is_some();
            let detail = if let Some(path) = install_detail {
                path
            } else if matches!(rule.kind, RuleKind::Domain) {
                "Web rule only".to_string()
            } else {
                "Not found on this machine".to_string()
            };

            ToolDiscovery {
                id: rule.id.to_string(),
                label: rule.label.to_string(),
                kind: rule.kind,
                installed,
                running: false,
                detail,
            }
        })
        .collect();

    discoveries.extend(scan_ai_extensions());
    discoveries
}

fn find_installed_tool(rule: &TargetRule) -> Option<String> {
    for path in app_candidates(rule.id) {
        if path.exists() {
            return Some(path.display().to_string());
        }
    }

    for command in command_candidates(rule.id) {
        if let Some(path) = find_command_on_path(command) {
            return Some(format!("PATH: {}", path.display()));
        }
    }

    None
}

fn app_candidates(rule_id: &str) -> Vec<PathBuf> {
    match rule_id {
        "openai-chatgpt-desktop" => app_paths("ChatGPT"),
        "openai-codex-desktop" => app_paths("Codex"),
        "anthropic-claude-desktop" => app_paths("Claude"),
        "cursor" => app_paths("Cursor"),
        "windsurf" => app_paths("Windsurf"),
        "deepseek-desktop" => app_paths("DeepSeek"),
        "doubao-desktop" => app_paths("Doubao"),
        "lm-studio" => app_paths("LM Studio"),
        "jan" => app_paths("Jan"),
        "gpt4all" => app_paths("GPT4All"),
        "anythingllm" => app_paths("AnythingLLM"),
        _ => Vec::new(),
    }
}

fn app_paths(app_name: &str) -> Vec<PathBuf> {
    let mut paths = Vec::new();

    paths.push(PathBuf::from(format!("/Applications/{app_name}.app")));
    if let Some(home) = env::var_os("HOME") {
        paths.push(
            PathBuf::from(home)
                .join("Applications")
                .join(format!("{app_name}.app")),
        );
    }

    paths
}

fn command_candidates(rule_id: &str) -> &'static [&'static str] {
    match rule_id {
        "openai-codex-cli" => &["codex"],
        "anthropic-claude-code" => &["claude", "claude-code"],
        "gemini-cli" => &["gemini"],
        "aider" => &["aider"],
        "opencode" => &["opencode"],
        "ollama" => &["ollama"],
        "open-webui" => &["open-webui"],
        "llama-cpp" => &["llama-server", "llama-cli"],
        "localai" => &["local-ai", "localai"],
        "vllm" => &["vllm"],
        _ => &[],
    }
}

fn find_command_on_path(command: &str) -> Option<PathBuf> {
    let path = env::var_os("PATH")?;

    for dir in env::split_paths(&path) {
        for candidate in executable_names(command) {
            let full_path = dir.join(candidate);
            if is_executable_file(&full_path) {
                return Some(full_path);
            }
        }
    }

    None
}

fn executable_names(command: &str) -> Vec<String> {
    vec![command.to_string()]
}

fn is_executable_file(path: &Path) -> bool {
    path.is_file()
}

fn scan_ai_extensions() -> Vec<ToolDiscovery> {
    let mut discoveries = Vec::new();

    for dir in extension_roots() {
        let Ok(entries) = fs::read_dir(&dir) else {
            continue;
        };

        for entry in entries.flatten() {
            let file_name = entry.file_name().to_string_lossy().into_owned();
            let Some(label) = ai_extension_label(&file_name) else {
                continue;
            };

            discoveries.push(ToolDiscovery {
                id: format!("extension-{}", normalize_id(&label)),
                label,
                kind: RuleKind::Extension,
                installed: true,
                running: false,
                detail: entry.path().display().to_string(),
            });
        }
    }

    discoveries.sort_by(|left, right| left.label.cmp(&right.label));
    discoveries.dedup_by(|left, right| left.label == right.label);
    discoveries
}

pub(crate) fn ai_extension_label(extension_dir_name: &str) -> Option<String> {
    let lower = extension_dir_name.to_lowercase();
    let mappings = [
        ("github.copilot-chat", "GitHub Copilot Chat"),
        ("github.copilot", "GitHub Copilot"),
        ("saoudrizwan.claude-dev", "Cline"),
        ("cline.cline", "Cline"),
        ("rooveterinaryinc.roo-cline", "Roo Code"),
        ("roo-cline", "Roo Code"),
        ("continue.continue", "Continue"),
        ("tabnine.tabnine-vscode", "Tabnine"),
        ("codeium.codeium", "Codeium"),
        ("sourcegraph.cody-ai", "Sourcegraph Cody"),
        ("qodo.qodo", "Qodo"),
        ("visualstudioexptteam.vscodeintellicode", "IntelliCode"),
        ("supermaven.supermaven", "Supermaven"),
        ("augment.vscode-augment", "Augment Code"),
    ];

    mappings
        .iter()
        .find(|(needle, _)| lower.starts_with(*needle) || lower.contains(&format!(".{needle}-")))
        .map(|(_, label)| (*label).to_string())
}

fn extension_roots() -> Vec<PathBuf> {
    let mut roots = Vec::new();

    if let Some(home) = env::var_os("HOME") {
        let home = PathBuf::from(home);
        roots.push(home.join(".vscode").join("extensions"));
        roots.push(home.join(".vscode-insiders").join("extensions"));
        roots.push(home.join(".cursor").join("extensions"));
        roots.push(home.join(".windsurf").join("extensions"));
    }

    roots
}

fn normalize_id(label: &str) -> String {
    label
        .to_lowercase()
        .chars()
        .map(|character| {
            if character.is_ascii_alphanumeric() {
                character
            } else {
                '-'
            }
        })
        .collect::<String>()
        .split('-')
        .filter(|part| !part.is_empty())
        .collect::<Vec<_>>()
        .join("-")
}
