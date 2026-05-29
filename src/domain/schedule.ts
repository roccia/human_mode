export type QuietAction = "notice" | "interrupt" | "close_after_warnings" | "strict_close";

export type ScheduleBlock = {
  id: string;
  days: string[];
  start: string;
  end: string;
  enabled: boolean;
};

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
export const WEEKEND = ["Sat", "Sun"];

export function quietActionLabel(action: QuietAction) {
  if (action === "notice") return "Just nudge me";
  if (action === "interrupt") return "Make me look at it";
  if (action === "strict_close") return "Close it. No debate.";
  return "Three strikes, then close";
}

export function quietActionDescription(action: QuietAction) {
  if (action === "notice") return "Send a notification. No drama.";
  if (action === "interrupt") return "Bring Human Mode forward before the shortcut wins.";
  if (action === "strict_close") return "Close matching tabs and apps immediately. No debate.";
  return "Warn twice, then close matching tabs and apps.";
}

export function currentScheduleBlock(schedule: ScheduleBlock[], now: Date) {
  const day = DAYS[(now.getDay() + 6) % 7];
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return schedule.find((block) => {
    if (!block.enabled || !block.days.includes(day)) return false;

    const start = parseTime(block.start);
    const end = parseTime(block.end);
    if (start <= end) return nowMinutes >= start && nowMinutes < end;
    return nowMinutes >= start || nowMinutes < end;
  });
}

export function nextWindowText(schedule: ScheduleBlock[]) {
  const next = schedule.find((block) => block.enabled && block.days.length > 0);
  if (!next) return "No thinking blocks yet.";
  return `${daysLabel(next.days)} ${next.start} - ${next.end}`;
}

export function daysPreset(days: string[]) {
  if (sameDays(days, DAYS)) return "everyday";
  if (sameDays(days, WEEKDAYS)) return "weekdays";
  if (sameDays(days, WEEKEND)) return "weekend";
  return "weekdays";
}

export function presetDays(preset: string) {
  if (preset === "everyday") return DAYS;
  if (preset === "weekend") return WEEKEND;
  return WEEKDAYS;
}

export function daysLabel(days: string[]) {
  if (sameDays(days, DAYS)) return "Every day";
  if (sameDays(days, WEEKDAYS)) return "Weekdays";
  if (sameDays(days, WEEKEND)) return "Weekend";
  return days.join(", ");
}

function sameDays(left: string[], right: string[]) {
  return left.length === right.length && right.every((day) => left.includes(day));
}

function parseTime(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return 0;
  return hour * 60 + minute;
}
