import type { BrowserTabScan, FrontmostContext, ProcessHit, RuleKind, ToolDiscovery } from "./monitor";

export type DetectionCategory = "Web" | "App" | "CLI" | "Editor" | "Local";

export type DetectionGroup = {
  id: string;
  label: string;
  category: DetectionCategory;
  kind: RuleKind;
  ruleIds: string[];
  webIds: string[];
  aliases: string[];
  description: string;
};

export type DisplayTool = DetectionGroup & {
  installed: boolean;
  running: boolean;
  openTabs: number;
  webHitTitles: string[];
  webHitDomains: string[];
  needsWebPermission: boolean;
  detail: string;
};

const ACTIVE_IDLE_LIMIT_SECONDS = 60;

export function buildDisplayTools(
  groups: DetectionGroup[],
  tools: ToolDiscovery[],
  hits: ProcessHit[],
  browserScan: BrowserTabScan,
): DisplayTool[] {
  const knownWebIds = new Set(groups.flatMap((group) => group.webIds));
  const coreTools = groups.map((group) => {
    const ruleIds = new Set(group.ruleIds);
    const webIds = new Set(group.webIds);
    const candidates = tools.filter((tool) => ruleIds.has(tool.id));
    const extensionHits =
      group.id === "ai-editor-extensions" ? tools.filter((tool) => tool.kind === "extension") : [];
    const runningCandidate = candidates.find((tool) => tool.running);
    const installedCandidate = candidates.find((tool) => tool.installed) ?? extensionHits[0];
    const webHits = browserScan.hits.filter((item) => webIds.has(item.tool_id));
    const hit = hits.find((item) => ruleIds.has(item.rule_id));
    const best = runningCandidate ?? installedCandidate ?? candidates[0];
    const detail = webHits[0]
      ? `${webHits[0].browser}: ${webHits[0].matched_domain}`
      : group.id === "ai-editor-extensions" && extensionHits.length > 0
        ? `${extensionHits.length} AI extension${extensionHits.length > 1 ? "s" : ""} installed`
        : best?.detail ?? "Watched";

    return {
      ...group,
      installed: Boolean(best?.installed || extensionHits.length > 0),
      running: Boolean(best?.running || hit),
      openTabs: webHits.length,
      webHitTitles: webHits.map((item) => item.title).filter(Boolean),
      webHitDomains: webHits.map((item) => item.matched_domain).filter(Boolean),
      needsWebPermission: Boolean(group.webIds.length > 0 && browserScan.permission_required && webHits.length === 0),
      detail,
    };
  });

  const otherWebHits = browserScan.hits.filter((item) => !knownWebIds.has(item.tool_id));
  if (otherWebHits.length === 0) return coreTools;

  return [
    ...coreTools,
    {
      id: "other-ai-web",
      label: "Other AI Web",
      category: "Web",
      kind: "domain",
      ruleIds: [],
      webIds: Array.from(new Set(otherWebHits.map((item) => item.tool_id))),
      aliases: Array.from(new Set(otherWebHits.map((item) => item.matched_domain))),
      description: "Additional AI web targets.",
      installed: false,
      running: false,
      openTabs: otherWebHits.length,
      webHitTitles: otherWebHits.map((item) => item.title).filter(Boolean),
      webHitDomains: otherWebHits.map((item) => item.matched_domain).filter(Boolean),
      needsWebPermission: false,
      detail: `${otherWebHits[0].browser}: ${otherWebHits[0].matched_domain}`,
    },
  ];
}

export function isActiveUse(tool: DisplayTool, frontmost: FrontmostContext) {
  if (frontmost.idle_seconds !== null && frontmost.idle_seconds > ACTIVE_IDLE_LIMIT_SECONDS) return false;

  const app = frontmost.app_name.toLowerCase();
  const title = frontmost.window_title.toLowerCase();
  const browserActive = ["safari", "chrome", "edge", "brave", "arc"].some((name) => app.includes(name));
  const terminalActive = ["terminal", "iterm", "warp", "wezterm", "alacritty", "ghostty"].some((name) => app.includes(name));

  if (tool.openTabs > 0 && browserActive) return frontmostBrowserMatchesTool(tool, title);
  if (tool.running && tool.kind === "cli" && terminalActive) return true;
  if (tool.running && tool.kind === "local" && (app.includes(tool.label.toLowerCase()) || terminalActive)) return true;
  if (tool.running && (app.includes(tool.label.toLowerCase()) || title.includes(tool.label.toLowerCase()))) return true;

  return false;
}

function frontmostBrowserMatchesTool(tool: DisplayTool, windowTitle: string) {
  const title = normalize(windowTitle);
  if (!title) return false;

  return [...tool.webHitTitles, ...tool.webHitDomains].some((candidate) => {
    const value = normalize(candidate);
    return value.length >= 4 && (title.includes(value) || value.includes(title));
  });
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function statusLabel(tool: DisplayTool) {
  if (tool.running) return "Running";
  if (tool.openTabs > 0) return "Open tab";
  if (tool.installed) return "Installed";
  if (tool.needsWebPermission) return "Needs permission";
  return "Watched";
}

export function browserStatusText(browserScan: BrowserTabScan) {
  if (browserScan.unsupported) return "Browser scan unavailable";
  if (browserScan.permission_required) return "Browser scan needs permission";
  if (browserScan.errors.length > 0) return "Browser scan partial";
  return "Browser scan ready";
}
