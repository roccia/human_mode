import type { QuietAction, ScheduleBlock } from "./schedule";

const PREFERENCES_KEY = "human-mode-preferences-v1";
const QUIET_ACTIONS: QuietAction[] = ["notice", "interrupt", "close_after_warnings", "strict_close"];

export type HumanModePreferences = {
  guardEnabled: boolean;
  notifyEnabled: boolean;
  quietAction: QuietAction;
  schedule: ScheduleBlock[];
  selectedToolIds: string[];
};

export function readGuardEnabled(fallback: boolean) {
  const value = readPreferences().guardEnabled;
  return typeof value === "boolean" ? value : fallback;
}

export function readNotifyEnabled(fallback: boolean) {
  const value = readPreferences().notifyEnabled;
  return typeof value === "boolean" ? value : fallback;
}

export function readQuietAction(fallback: QuietAction) {
  const value = readPreferences().quietAction;
  return isQuietAction(value) ? value : fallback;
}

export function readSchedule(fallback: ScheduleBlock[]) {
  const value = readPreferences().schedule;
  return Array.isArray(value) && value.every(isScheduleBlock) ? value : cloneSchedule(fallback);
}

export function readSelectedToolIds(fallback: Set<string>) {
  const value = readPreferences().selectedToolIds;
  if (!Array.isArray(value)) return new Set(fallback);

  const knownIds = fallback;
  const selected = value.filter((id): id is string => typeof id === "string" && knownIds.has(id));
  return new Set(selected);
}

export function writePreferences(preferences: HumanModePreferences) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
}

function readPreferences(): Partial<HumanModePreferences> {
  if (typeof window === "undefined") return {};

  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return {};
    const value = JSON.parse(raw);
    return typeof value === "object" && value !== null ? value : {};
  } catch {
    return {};
  }
}

function isQuietAction(value: unknown): value is QuietAction {
  return typeof value === "string" && QUIET_ACTIONS.includes(value as QuietAction);
}

function isScheduleBlock(value: unknown): value is ScheduleBlock {
  if (typeof value !== "object" || value === null) return false;
  const block = value as Partial<ScheduleBlock>;
  return (
    typeof block.id === "string" &&
    Array.isArray(block.days) &&
    block.days.every((day) => typeof day === "string") &&
    typeof block.start === "string" &&
    typeof block.end === "string" &&
    typeof block.enabled === "boolean"
  );
}

function cloneSchedule(schedule: ScheduleBlock[]) {
  return schedule.map((block) => ({ ...block, days: [...block.days] }));
}
