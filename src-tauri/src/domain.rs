use serde::Serialize;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub(crate) enum RuleKind {
    App,
    Cli,
    Domain,
    Extension,
    Local,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub(crate) enum RuleAction {
    Warn,
    Close,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub(crate) struct TargetRule {
    pub(crate) id: &'static str,
    pub(crate) label: &'static str,
    pub(crate) kind: RuleKind,
    pub(crate) matchers: &'static [&'static str],
    pub(crate) action: RuleAction,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub(crate) struct ProcessHit {
    pub(crate) pid: u32,
    pub(crate) name: String,
    pub(crate) executable: String,
    pub(crate) command: String,
    pub(crate) rule_id: String,
    pub(crate) rule_label: String,
    pub(crate) rule_kind: RuleKind,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub(crate) struct ToolDiscovery {
    pub(crate) id: String,
    pub(crate) label: String,
    pub(crate) kind: RuleKind,
    pub(crate) installed: bool,
    pub(crate) running: bool,
    pub(crate) detail: String,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) struct WebTarget {
    pub(crate) id: &'static str,
    pub(crate) label: &'static str,
    pub(crate) domains: &'static [&'static str],
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub(crate) struct BrowserTabHit {
    pub(crate) browser: String,
    pub(crate) title: String,
    pub(crate) url: String,
    pub(crate) matched_domain: String,
    pub(crate) tool_id: String,
    pub(crate) tool_label: String,
}

#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize)]
pub(crate) struct BrowserTabScan {
    pub(crate) hits: Vec<BrowserTabHit>,
    pub(crate) scanned_browsers: Vec<String>,
    pub(crate) errors: Vec<String>,
    pub(crate) permission_required: bool,
    pub(crate) unsupported: bool,
}

#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize)]
pub(crate) struct BrowserTabCloseResult {
    pub(crate) closed_tabs: usize,
    pub(crate) errors: Vec<String>,
    pub(crate) unsupported: bool,
}

#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize)]
pub(crate) struct FrontmostContext {
    pub(crate) app_name: String,
    pub(crate) window_title: String,
    pub(crate) idle_seconds: Option<u64>,
    pub(crate) permission_required: bool,
    pub(crate) unsupported: bool,
    pub(crate) error: Option<String>,
}
