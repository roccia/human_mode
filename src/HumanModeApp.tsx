import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { emit, listen } from "@tauri-apps/api/event";
import { getCurrentWindow, UserAttentionType } from "@tauri-apps/api/window";
import {
  BellRinging,
  ChartBar,
  Clock,
  Eye,
  Moon,
  Pause,
  Play,
  Plus,
  Power,
  Robot,
  SealCheck,
  SlidersHorizontal,
  Sun,
} from "@phosphor-icons/react";
import { InlineAlert } from "./components/InlineAlert";
import { PanelHeader } from "./components/PanelHeader";
import humanModeMark from "./assets/human-mode-mark.png";
import type { MonitorSnapshot } from "./domain/monitor";
import { EMPTY_MONITOR_SNAPSHOT } from "./domain/monitor";
import {
  DAYS,
  WEEKDAYS,
  currentScheduleBlock,
  daysLabel,
  nextWindowText,
  quietActionDescription,
  quietActionLabel,
  type QuietAction,
  type ScheduleBlock,
} from "./domain/schedule";
import { emptyStats, ensureTodayStats, formatDuration, todayKey, type TodayStatsStore } from "./domain/stats";
import { DETECTION_GROUPS } from "./domain/detectionGroups";
import {
  readGuardEnabled,
  readNotifyEnabled,
  readQuietAction,
  readSchedule,
  readSelectedToolIds,
  writePreferences,
} from "./domain/preferences";
import { applyTheme, readTheme, THEME_EVENT, writeTheme, type ThemeMode } from "./domain/theme";
import { TRAY_STATE_EVENT, writeTrayUiState } from "./domain/trayState";
import {
  buildDisplayTools,
  isActiveUse,
  type DisplayTool,
} from "./domain/targets";
import { CurrentTargets } from "./features/dashboard/CurrentTargets";
import { GuardNoticeDialog, type GuardPrompt } from "./features/guard/GuardNoticeDialog";
import { UsageBars } from "./features/dashboard/UsageBars";
import { ScheduleRow } from "./features/schedule/ScheduleRow";
import { WatchlistDialog } from "./features/watchlist/WatchlistDialog";
import {
  closeBrowserTabs,
  getMonitorSnapshot,
  listenMonitorSnapshot,
  refreshMonitorSnapshot,
  setFastBrowserScan,
  terminateProcess,
} from "./tauri/monitorClient";
import {
  checkNotificationStatus,
  readNotificationStatus,
  requestNotificationStatus,
  sendSystemNotification,
  type SystemNotificationStatus,
} from "./tauri/notificationClient";
import "./HumanMode.css";

type ScanState = "idle" | "loading" | "error";

const STATS_KEY = "human-mode-today-stats-v2";
const ATTEMPTS_KEY = "human-mode-warning-attempts";
const CLOSE_AFTER_WARNINGS_LIMIT = 3;
const NOTICE_REPEAT_MS = 60_000;
const WARNING_STEP_MS = 10_000;

const DEFAULT_SCHEDULE: ScheduleBlock[] = [
  {
    id: "weekdays-morning",
    days: WEEKDAYS,
    start: "09:00",
    end: "12:00",
    enabled: true,
  },
  {
    id: "evening",
    days: DAYS,
    start: "20:00",
    end: "22:00",
    enabled: true,
  },
];

const DEFAULT_SELECTED_TOOL_IDS = new Set(DETECTION_GROUPS.map((tool) => tool.id));

export default function HumanModeApp() {
  const [guardEnabled, setGuardEnabled] = useState(() => readGuardEnabled(true));
  const [notifyEnabled, setNotifyEnabled] = useState(() => readNotifyEnabled(true));
  const [notificationStatus, setNotificationStatus] = useState<SystemNotificationStatus>(readNotificationStatus);
  const [watchlistOpen, setWatchlistOpen] = useState(false);
  const [schedule, setSchedule] = useState(() => readSchedule(DEFAULT_SCHEDULE));
  const [quietAction, setQuietAction] = useState<QuietAction>(() => readQuietAction("close_after_warnings"));
  const [theme, setTheme] = useState<ThemeMode>(readTheme);
  const [monitorSnapshot, setMonitorSnapshot] = useState<MonitorSnapshot>(EMPTY_MONITOR_SNAPSHOT);
  const [selectedToolIds, setSelectedToolIds] = useState<Set<string>>(() => readSelectedToolIds(DEFAULT_SELECTED_TOOL_IDS));
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [error, setError] = useState("");
  const [noticeKey, setNoticeKey] = useState("");
  const [guardPrompt, setGuardPrompt] = useState<GuardPrompt | null>(null);
  const [pausedUntil, setPausedUntil] = useState(0);
  const [nowMs, setNowMs] = useState(Date.now());
  const [warningAttempts, setWarningAttempts] = useState<Record<string, number>>(loadAttempts);
  const [stats, setStats] = useState<TodayStatsStore>(loadTodayStats);
  const [desktopRuntime] = useState(hasDesktopRuntime);
  const refreshInFlight = useRef(false);

  const tools = monitorSnapshot.tools;
  const hits = monitorSnapshot.hits;
  const browserScan = monitorSnapshot.browser_scan;
  const frontmost = monitorSnapshot.frontmost;
  const displayTools = useMemo(() => buildDisplayTools(DETECTION_GROUPS, tools, hits, browserScan), [browserScan, hits, tools]);
  const activeBlock = useMemo(() => currentScheduleBlock(schedule, new Date(nowMs)), [nowMs, schedule]);
  const paused = pausedUntil > nowMs;
  const guardActive = guardEnabled && !paused;
  const quietActive = guardActive && Boolean(activeBlock);
  const activeUseTools = useMemo(
    () => displayTools.filter((tool) => selectedToolIds.has(tool.id) && isActiveUse(tool, frontmost)),
    [displayTools, frontmost, selectedToolIds],
  );
  const detectedTools = useMemo(
    () => displayTools.filter((tool) => selectedToolIds.has(tool.id) && (tool.running || tool.openTabs > 0)),
    [displayTools, selectedToolIds],
  );
  const detectedNames = detectedTools.map((tool) => tool.label).join(", ");

  const scanAll = useCallback(async () => {
    if (!desktopRuntime || refreshInFlight.current) return;

    refreshInFlight.current = true;
    setScanState("loading");
    setError("");

    try {
      setMonitorSnapshot(await refreshMonitorSnapshot());
      setScanState("idle");
    } catch (scanError) {
      setError(String(scanError));
      setScanState("error");
    } finally {
      refreshInFlight.current = false;
    }
  }, [desktopRuntime]);

  function updateScheduleBlock(id: string, patch: Partial<ScheduleBlock>) {
    setSchedule((current) => current.map((block) => (block.id === id ? { ...block, ...patch } : block)));
  }

  function deleteScheduleBlock(id: string) {
    setSchedule((current) => current.filter((block) => block.id !== id));
  }

  function addScheduleBlock() {
    setSchedule((current) => [
      ...current,
      {
        id: `block-${Date.now()}`,
        days: WEEKDAYS,
        start: "14:00",
        end: "16:00",
        enabled: true,
      },
    ]);
  }

  function toggleTool(toolId: string) {
    setSelectedToolIds((current) => {
      const next = new Set(current);
      if (next.has(toolId)) next.delete(toolId);
      else next.add(toolId);
      return next;
    });
  }

  async function ensureNotificationPermission(promptForPermission: boolean): Promise<SystemNotificationStatus> {
    if (!desktopRuntime) {
      setNotificationStatus("unsupported");
      return "unsupported";
    }

    const permission = promptForPermission ? await requestNotificationStatus() : await checkNotificationStatus();
    setNotificationStatus(permission);
    return permission;
  }

  async function toggleNotifications() {
    try {
      if (!notifyEnabled) {
        const permission = await ensureNotificationPermission(true);
        setNotifyEnabled(permission === "granted");
        if (permission === "granted") {
          setError("");
          await sendSystemNotification({
            title: "Human Mode",
            body: "System notifications are on.",
            sound: "Ping",
            silent: false,
          });
        }
        return;
      }

      if (notificationStatus !== "granted") {
        const permission = await ensureNotificationPermission(true);
        setNotifyEnabled(permission === "granted");
        return;
      }

      setNotifyEnabled(false);
    } catch (notificationError) {
      setNotifyEnabled(false);
      setError(`Notification failed: ${String(notificationError)}`);
    }
  }

  async function notifyGuardHit(names: string) {
    if (!notifyEnabled || !desktopRuntime) return;

    try {
      const permission = await ensureNotificationPermission(false);
      if (permission !== "granted") {
        if (permission === "denied") {
          setError("Notifications are blocked in macOS Settings. Human Mode can still interrupt in-app.");
        }
        return;
      }

      await sendSystemNotification({
        title: "Human Mode",
        body: `Open now: ${names}. Stop generating. Start thinking.`,
        sound: "Ping",
        silent: false,
      });
    } catch (notificationError) {
      setError(`Notification failed: ${String(notificationError)}`);
    }
  }

  async function raiseGuardWindow() {
    if (!desktopRuntime) return;

    try {
      const window = getCurrentWindow();
      await window.show();
      await window.unminimize();
      await window.setFocus();
      await window.requestUserAttention(UserAttentionType.Critical);
    } catch {
      // OS focus rules can reject activation. The in-app dialog still renders when visible.
    }
  }

  async function closeDetectedTools(toolsToClose: DisplayTool[]) {
    const ruleIds = new Set(toolsToClose.flatMap((tool) => tool.ruleIds));
    const pids = hits.filter((hit) => ruleIds.has(hit.rule_id)).map((hit) => hit.pid);
    const webIds = Array.from(new Set(toolsToClose.flatMap((tool) => tool.webIds)));

    await Promise.allSettled(pids.map((pid) => terminateProcess(pid)));

    if (webIds.length > 0) {
      const result = await closeBrowserTabs(webIds);
      if (result.errors.length > 0) {
        setError(`Browser close partial: ${result.errors.join("; ")}`);
      }
    }

    try {
      setMonitorSnapshot(await refreshMonitorSnapshot());
    } catch (refreshError) {
      setError(String(refreshError));
    }
  }

  function pauseGuard() {
    const now = Date.now();
    setNowMs(now);
    setPausedUntil(now + 15 * 60_000);
  }

  function resumeGuard() {
    setNowMs(Date.now());
    setPausedUntil(0);
    setGuardPrompt(null);
  }

  function togglePause() {
    if (paused) resumeGuard();
    else pauseGuard();
  }

  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  useEffect(() => {
    if (!desktopRuntime) return;

    let mounted = true;
    let cleanupSnapshot: (() => void) | undefined;

    checkNotificationStatus()
      .then((status) => {
        if (!mounted) return;
        setNotificationStatus(status);
        if (status !== "granted") {
          setNotifyEnabled(false);
        }
      })
      .catch((notificationError) => {
        if (mounted) setError(`Notification check failed: ${String(notificationError)}`);
      });

    getMonitorSnapshot()
      .then((snapshot) => {
        if (mounted) setMonitorSnapshot(snapshot);
      })
      .catch((snapshotError) => {
        if (mounted) setError(String(snapshotError));
      });

    listenMonitorSnapshot((snapshot) => {
      setMonitorSnapshot(snapshot);
    }).then((unlisten) => {
      cleanupSnapshot = unlisten;
    });

    const clockTimer = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => {
      mounted = false;
      cleanupSnapshot?.();
      window.clearInterval(clockTimer);
    };
  }, [desktopRuntime]);

  useEffect(() => {
    if (!desktopRuntime) return;

    setFastBrowserScan(quietActive).catch((scanError) => {
      setError(`Monitor mode update failed: ${String(scanError)}`);
    });
  }, [desktopRuntime, quietActive]);

  useEffect(() => {
    if (!desktopRuntime) return;

    let cleanup: (() => void) | undefined;
    listen<number>("tray-pause-guard", () => {
      const now = Date.now();
      setNowMs(now);
      setPausedUntil(now + 15 * 60_000);
    }).then((unlisten) => {
      cleanup = unlisten;
    });

    return () => cleanup?.();
  }, [desktopRuntime]);

  useEffect(() => {
    const hasDetected = detectedTools.length > 0;
    const hasActiveUse = activeUseTools.length > 0;

    if (!hasDetected && !hasActiveUse) return;

    // Count active use separately from "just left open" time so stats do not
    // punish idle Codex/Claude windows that are not frontmost.
    const tickSeconds = 5;
    const timer = window.setInterval(() => {
      setStats((current) => {
        const todayStats = ensureTodayStats(current);
        const hour = new Date().getHours();
        const nextHourly = [...todayStats.hourlyActiveSeconds];

        if (hasActiveUse) {
          nextHourly[hour] = (nextHourly[hour] ?? 0) + tickSeconds;
        }

        return {
          ...todayStats,
          activeAiSeconds: todayStats.activeAiSeconds + (hasActiveUse ? tickSeconds : 0),
          detectedAiSeconds: todayStats.detectedAiSeconds + (hasDetected ? tickSeconds : 0),
          hourlyActiveSeconds: nextHourly,
        };
      });
    }, tickSeconds * 1_000);

    return () => window.clearInterval(timer);
  }, [activeUseTools.length, detectedTools.length]);

  useEffect(() => {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    const trayState = {
      guardEnabled,
      paused,
      quietActive,
      detectedCount: detectedTools.length,
      activeAiText: formatDuration(stats.activeAiSeconds),
      interventionText: trayInterventionText(quietAction),
    };

    writeTrayUiState(trayState);
    if (desktopRuntime) {
      emit(TRAY_STATE_EVENT, trayState);
    }
  }, [desktopRuntime, detectedTools.length, guardEnabled, paused, quietAction, quietActive, stats.activeAiSeconds]);

  useEffect(() => {
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(warningAttempts));
  }, [warningAttempts]);

  useEffect(() => {
    writePreferences({
      guardEnabled,
      notifyEnabled,
      quietAction,
      schedule,
      selectedToolIds: Array.from(selectedToolIds),
    });
  }, [guardEnabled, notifyEnabled, quietAction, schedule, selectedToolIds]);

  useEffect(() => {
    applyTheme(theme);
    writeTheme(theme);
    if (desktopRuntime) {
      emit(THEME_EVENT, theme);
    }
  }, [desktopRuntime, theme]);

  useEffect(() => {
    if (!quietActive || detectedTools.length === 0) {
      setGuardPrompt(null);
      return;
    }

    const action = quietAction;
    const names = detectedNames || "AI tools";
    const targetKey = detectedTools.map((tool) => tool.id).sort().join("|");
    const attemptKey = `${todayKey()}-${action}-${targetKey}`;
    const repeatMs = action === "notice" ? NOTICE_REPEAT_MS : WARNING_STEP_MS;
    // Bucket notifications by target set and response level to avoid a new
    // modal every monitor tick while the same AI tools remain open.
    const bucket = `${todayKey()}-${action}-${targetKey}-${Math.floor(Date.now() / repeatMs)}`;
    if (noticeKey === bucket) return;

    const attemptCount = (warningAttempts[attemptKey] ?? 0) + 1;

    setNoticeKey(bucket);
    notifyGuardHit(names);
    if (action !== "notice") {
      setGuardPrompt({ key: bucket, names, attemptCount, tools: detectedTools });
      window.setTimeout(() => {
        raiseGuardWindow();
      }, 400);
    }
    setStats((current) => {
      const todayStats = ensureTodayStats(current);
      return { ...todayStats, blockedAttempts: todayStats.blockedAttempts + 1 };
    });
    setWarningAttempts((current) => {
      return { ...current, [attemptKey]: attemptCount };
    });

    if (action === "strict_close" || (action === "close_after_warnings" && attemptCount >= CLOSE_AFTER_WARNINGS_LIMIT)) {
      closeDetectedTools(detectedTools);
    }
  }, [detectedNames, detectedTools, noticeKey, quietAction, quietActive, warningAttempts]);

  return (
    <main className="hm-app">
      <header className="hm-topbar">
        <div className="hm-brand">
          <img className="hm-logo" src={humanModeMark} alt="" aria-hidden="true" />
          <div>
            <h1>Human Mode</h1>
            <p>Stop generating. Start thinking.</p>
          </div>
        </div>

        <div className="hm-top-actions">
          <button className="hm-ghost-button" type="button" aria-pressed={paused} onClick={togglePause}>
            {paused ? <Play size={16} weight="bold" /> : <Pause size={16} weight="bold" />}
            {paused ? "Resume" : "Pause 15"}
          </button>
          <button className="hm-ghost-button" type="button" aria-pressed={theme === "dark"} onClick={toggleTheme}>
            {theme === "dark" ? <Sun size={16} weight="bold" /> : <Moon size={16} weight="bold" />}
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          <button
            className="hm-ghost-button"
            disabled={notificationStatus === "unsupported"}
            type="button"
            onClick={toggleNotifications}
          >
            <BellRinging size={16} weight="bold" />
            {notificationButtonText(notifyEnabled, notificationStatus)}
          </button>
          <button className="hm-ghost-button" disabled={scanState === "loading"} type="button" onClick={scanAll}>
            <Eye size={16} weight="bold" />
            {scanState === "loading" ? "Scanning" : "Scan"}
          </button>
          <button className="hm-ghost-button" type="button" onClick={() => setWatchlistOpen(true)}>
            <SlidersHorizontal size={16} weight="bold" />
            Watchlist
          </button>
        </div>
      </header>

      <section className="hm-hero">
        <button
          className={guardEnabled ? "hm-power hm-power-on" : "hm-power"}
          type="button"
          aria-pressed={guardEnabled}
          onClick={() => setGuardEnabled((current) => !current)}
        >
          <span><Power size={22} weight="bold" /></span>
          {guardEnabled ? "On" : "Off"}
        </button>
        <div className="hm-status-copy">
          <span className={quietActive ? "hm-status-dot hm-status-dot-on" : "hm-status-dot"} />
          <div>
            <strong>{statusHeadline(guardEnabled, paused, quietActive)}</strong>
            <p>{statusDescription(paused, pausedUntil, activeBlock, schedule, nowMs, quietAction)}</p>
          </div>
        </div>
        <label className="hm-action-select">
          <span>Response level</span>
          <select value={quietAction} onChange={(event) => setQuietAction(event.target.value as QuietAction)}>
            <option value="notice">{quietActionLabel("notice")}</option>
            <option value="interrupt">{quietActionLabel("interrupt")}</option>
            <option value="close_after_warnings">{quietActionLabel("close_after_warnings")}</option>
            <option value="strict_close">{quietActionLabel("strict_close")}</option>
          </select>
        </label>
        <div className="hm-tray-note">
          <SealCheck size={18} weight="bold" />
          <span>Tray ready. Closing the window keeps Human Mode watching.</span>
        </div>
      </section>

      {error ? <InlineAlert text={error} /> : null}

      {quietActive && detectedTools.length > 0 ? (
        <InlineAlert
          tone="warn"
          text={`${detectedNames} ${detectedTools.length > 1 ? "are" : "is"} open. Human Mode noticed.`}
        />
      ) : null}

      <section className="hm-grid">
        <section className="hm-panel hm-current-panel">
          <PanelHeader icon={<Robot size={18} weight="bold" />} title="Now" subtitle="Open AI targets and current warnings." />
          <CurrentTargets tools={detectedTools} frontmost={frontmost} />
        </section>

        <section className="hm-panel hm-schedule-panel">
          <PanelHeader icon={<Clock size={18} weight="bold" />} title="No-AI hours" subtitle={'Block the hours where "one quick prompt" becomes the whole job.'} />
          <div className="hm-schedule-list">
            {schedule.map((block) => (
              <ScheduleRow
                block={block}
                key={block.id}
                onChange={updateScheduleBlock}
                onDelete={deleteScheduleBlock}
              />
            ))}
          </div>
          <button className="hm-add-row" type="button" onClick={addScheduleBlock}>
            <Plus size={18} weight="bold" />
            Add thinking time
          </button>
        </section>

        <section className="hm-panel hm-stats-panel">
          <PanelHeader icon={<ChartBar size={18} weight="bold" />} title="Today" subtitle="Only active AI use counts. Loitering is tracked separately." />
          <div className="hm-stat-large">
            <span>Active AI time</span>
            <strong>{formatDuration(stats.activeAiSeconds)}</strong>
          </div>
          <UsageBars stats={stats} />
          <div className="hm-stat-foot">
            <span>Detected open</span>
            <strong>{formatDuration(stats.detectedAiSeconds)}</strong>
          </div>
        </section>
      </section>

      {watchlistOpen ? (
        <WatchlistDialog
          browserScan={browserScan}
          displayTools={displayTools}
          onClose={() => setWatchlistOpen(false)}
          onToggle={toggleTool}
          selectedToolIds={selectedToolIds}
        />
      ) : null}

      {guardPrompt ? (
        <GuardNoticeDialog
          action={quietAction}
          prompt={guardPrompt}
          onDismiss={() => setGuardPrompt(null)}
          onPause={() => {
            pauseGuard();
            setGuardPrompt(null);
          }}
        />
      ) : null}
    </main>
  );
}

function statusHeadline(guardEnabled: boolean, paused: boolean, quietActive: boolean) {
  if (!guardEnabled) return "Human Mode is off. Free will is unsupervised.";
  if (paused) return "Paused. Your shortcuts get 15 minutes.";
  if (quietActive) return "No-AI hours are active.";
  return "Watching for prompt reflexes.";
}

function statusDescription(
  paused: boolean,
  pausedUntil: number,
  activeBlock: ScheduleBlock | undefined,
  schedule: ScheduleBlock[],
  nowMs: number,
  quietAction: QuietAction,
) {
  if (paused) return `Back on duty in ${Math.max(1, Math.ceil((pausedUntil - nowMs) / 60_000))} min.`;
  if (activeBlock) return `${daysLabel(activeBlock.days)} ${activeBlock.start} - ${activeBlock.end}. ${quietActionLabel(quietAction)}. ${quietActionDescription(quietAction)}`;
  return `Next no-AI hours: ${nextWindowText(schedule)}`;
}

function notificationButtonText(enabled: boolean, status: SystemNotificationStatus) {
  if (status === "denied") return "Notify blocked";
  if (status === "default") return "Enable notify";
  if (status === "unsupported") return "Notify unavailable";
  if (!enabled) return "Notify off";
  return "Notify on";
}

function trayInterventionText(action: QuietAction) {
  if (action === "close_after_warnings") return "Three strikes, then close";
  return quietActionLabel(action);
}

function loadTodayStats(): TodayStatsStore {
  const fallback = emptyStats();
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<TodayStatsStore>;
    if (parsed.date !== todayKey()) return fallback;
    return {
      ...fallback,
      ...parsed,
      hourlyActiveSeconds:
        Array.isArray(parsed.hourlyActiveSeconds) && parsed.hourlyActiveSeconds.length === 24
          ? parsed.hourlyActiveSeconds
          : fallback.hourlyActiveSeconds,
    };
  } catch {
    return fallback;
  }
}

function loadAttempts(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

function hasDesktopRuntime() {
  return typeof window !== "undefined" && ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);
}
