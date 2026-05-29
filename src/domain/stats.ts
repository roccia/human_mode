export type TodayStatsStore = {
  date: string;
  activeAiSeconds: number;
  detectedAiSeconds: number;
  blockedAttempts: number;
  hourlyActiveSeconds: number[];
};

export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours > 0) return `${hours}h ${remainingMinutes}m`;
  return `${minutes}m`;
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function emptyStats(): TodayStatsStore {
  return {
    date: todayKey(),
    activeAiSeconds: 0,
    detectedAiSeconds: 0,
    blockedAttempts: 0,
    hourlyActiveSeconds: Array.from({ length: 24 }, () => 0),
  };
}

export function ensureTodayStats(stats: TodayStatsStore): TodayStatsStore {
  if (stats.date === todayKey()) return stats;
  return emptyStats();
}
