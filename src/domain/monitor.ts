export type RuleKind = "app" | "cli" | "domain" | "extension" | "local";

export type ToolDiscovery = {
  id: string;
  label: string;
  kind: RuleKind;
  installed: boolean;
  running: boolean;
  detail: string;
};

export type ProcessHit = {
  pid: number;
  name?: string;
  executable?: string;
  command?: string;
  rule_id: string;
  rule_label: string;
  rule_kind: RuleKind;
};

export type BrowserTabHit = {
  browser: string;
  title: string;
  url: string;
  matched_domain: string;
  tool_id: string;
  tool_label: string;
};

export type BrowserTabScan = {
  hits: BrowserTabHit[];
  scanned_browsers: string[];
  errors: string[];
  permission_required: boolean;
  unsupported: boolean;
};

export type BrowserTabCloseResult = {
  closed_tabs: number;
  errors: string[];
  unsupported: boolean;
};

export type FrontmostContext = {
  app_name: string;
  window_title: string;
  idle_seconds: number | null;
  permission_required: boolean;
  unsupported: boolean;
  error: string | null;
};

export type MonitorTimings = {
  process_ms: number;
  browser_ms: number;
  installed_ms: number;
  frontmost_ms: number;
};

export type MonitorSnapshot = {
  tools: ToolDiscovery[];
  hits: ProcessHit[];
  browser_scan: BrowserTabScan;
  frontmost: FrontmostContext;
  timings: MonitorTimings;
  updated_at_ms: number;
};

export const EMPTY_BROWSER_SCAN: BrowserTabScan = {
  hits: [],
  scanned_browsers: [],
  errors: [],
  permission_required: false,
  unsupported: false,
};

export const EMPTY_FRONTMOST: FrontmostContext = {
  app_name: "",
  window_title: "",
  idle_seconds: null,
  permission_required: false,
  unsupported: false,
  error: null,
};

export const EMPTY_MONITOR_SNAPSHOT: MonitorSnapshot = {
  tools: [],
  hits: [],
  browser_scan: EMPTY_BROWSER_SCAN,
  frontmost: EMPTY_FRONTMOST,
  timings: {
    process_ms: 0,
    browser_ms: 0,
    installed_ms: 0,
    frontmost_ms: 0,
  },
  updated_at_ms: 0,
};
