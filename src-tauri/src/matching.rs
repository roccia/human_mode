use std::ffi::OsStr;

use crate::{
    catalog::WEB_TARGETS,
    domain::{RuleKind, TargetRule, WebTarget},
};

impl TargetRule {
    pub(crate) fn matches_process(&self, name: &str, executable: &str, command: &str) -> bool {
        let name_lower = name.to_lowercase();
        let executable_lower = executable.to_lowercase();
        let command_lower = command.to_lowercase();
        let command_name = command
            .split_whitespace()
            .next()
            .map(command_basename)
            .unwrap_or_default();

        match self.kind {
            RuleKind::App => self.matchers.iter().any(|matcher| {
                let matcher_lower = matcher.to_lowercase();
                executable_lower.contains(&matcher_lower)
            }),
            RuleKind::Local => self
                .matchers
                .iter()
                .any(|matcher| local_model_process_matches(name, executable, command, matcher)),
            RuleKind::Cli => {
                !is_known_app_helper(&executable_lower)
                    && self.matchers.iter().any(|matcher| {
                        let matcher_lower = matcher.to_lowercase();
                        command_name == matcher_lower
                            || name_lower == matcher_lower
                            || command_lower == matcher_lower
                    })
            }
            RuleKind::Domain | RuleKind::Extension => false,
        }
    }
}

pub(crate) fn match_web_target(url: &str) -> Option<(&'static WebTarget, &'static str)> {
    let host = extract_host(url)?;

    WEB_TARGETS.iter().find_map(|target| {
        target
            .domains
            .iter()
            .find(|domain| host_matches_domain(&host, domain))
            .map(|domain| (target, *domain))
    })
}

pub(crate) fn extract_host(url: &str) -> Option<String> {
    let trimmed = url.trim();
    if trimmed.is_empty() {
        return None;
    }

    let without_scheme = trimmed.split_once("://").map_or(trimmed, |(_, rest)| rest);
    let authority = without_scheme.split(['/', '?', '#']).next()?.trim();
    let host_port = authority.rsplit('@').next().unwrap_or(authority);
    let host = host_port
        .trim_start_matches('[')
        .split([']', ':'])
        .next()?
        .trim()
        .trim_end_matches('.');

    if host.is_empty() {
        None
    } else {
        Some(host.to_lowercase())
    }
}

pub(crate) fn host_matches_domain(host: &str, domain: &str) -> bool {
    host == domain || host.ends_with(&format!(".{domain}"))
}

#[cfg(test)]
pub(crate) fn is_local_model_process(name: &str, executable: &str, command: &str) -> bool {
    [
        "ollama",
        "lm studio",
        "lmstudio",
        "jan.app",
        "gpt4all",
        "anythingllm",
        "open-webui",
        "llama-server",
        "llama-cli",
        "local-ai",
        "localai",
        "vllm",
    ]
    .iter()
    .any(|matcher| local_model_process_matches(name, executable, command, matcher))
}

pub(crate) fn local_model_process_matches(
    name: &str,
    executable: &str,
    command: &str,
    matcher: &str,
) -> bool {
    let haystack = format!("{name} {executable} {command}").to_lowercase();
    haystack.contains(&matcher.to_lowercase())
}

pub(crate) fn os_to_string(value: &OsStr) -> String {
    value.to_string_lossy().into_owned()
}

fn command_basename(value: &str) -> String {
    value
        .rsplit(['/', '\\'])
        .next()
        .unwrap_or(value)
        .trim_end_matches(".exe")
        .to_lowercase()
}

fn is_known_app_helper(executable_lower: &str) -> bool {
    // Desktop AI apps often spawn helpers with CLI-like names. Keep those out of
    // CLI matches so "Codex.app" does not show up as "Codex CLI" in the UI.
    executable_lower.contains("/applications/codex.app/")
        || executable_lower.contains("/applications/claude.app/")
        || executable_lower.contains("/applications/cursor.app/")
        || executable_lower.contains("/applications/windsurf.app/")
        || executable_lower.contains("codex computer use.app")
        || executable_lower.contains("/.codex/")
}
