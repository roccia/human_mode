import type { TodayStatsStore } from "../../domain/stats";

export function UsageBars({ stats }: { stats: TodayStatsStore }) {
  const hourlyMinutes = stats.hourlyActiveSeconds.map((seconds) => Math.round(seconds / 60));
  const maxMinutes = Math.max(15, ...hourlyMinutes);

  return (
    <div className="hm-chart" aria-label="Active AI minutes by hour">
      <div className="hm-y-axis">
        <span>{maxMinutes}m</span>
        <span>{Math.round(maxMinutes / 2)}m</span>
        <span>0</span>
      </div>
      <div className="hm-bars">
        {hourlyMinutes.map((minutes, index) => (
          <span
            className={minutes > 0 ? "hm-bar hm-bar-on" : "hm-bar"}
            key={index}
            style={{ height: `${Math.max(4, (minutes / maxMinutes) * 100)}%` }}
            title={`${index}:00 ${minutes}m`}
          />
        ))}
      </div>
      <div className="hm-x-axis">
        <span>0</span>
        <span>6</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </div>
    </div>
  );
}
