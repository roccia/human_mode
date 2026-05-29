import { Pause, Play, Trash } from "@phosphor-icons/react";
import { daysPreset, presetDays, type ScheduleBlock } from "../../domain/schedule";

export function ScheduleRow({
  block,
  onChange,
  onDelete,
}: {
  block: ScheduleBlock;
  onChange: (id: string, patch: Partial<ScheduleBlock>) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <article className={block.enabled ? "hm-schedule-row" : "hm-schedule-row hm-schedule-row-muted"}>
      <select
        aria-label="Days"
        value={daysPreset(block.days)}
        onChange={(event) => onChange(block.id, { days: presetDays(event.target.value) })}
      >
        <option value="everyday">Every day</option>
        <option value="weekdays">Weekdays</option>
        <option value="weekend">Weekend</option>
      </select>
      <div className="hm-time-inputs">
        <input aria-label="Start time" value={block.start} onChange={(event) => onChange(block.id, { start: event.target.value })} />
        <span>-</span>
        <input aria-label="End time" value={block.end} onChange={(event) => onChange(block.id, { end: event.target.value })} />
      </div>
      <button
        className="hm-icon-button"
        type="button"
        aria-label={block.enabled ? "Disable thinking time" : "Enable thinking time"}
        onClick={() => onChange(block.id, { enabled: !block.enabled })}
      >
        {block.enabled ? <Pause size={16} weight="bold" /> : <Play size={16} weight="bold" />}
      </button>
      <button className="hm-icon-button" type="button" aria-label="Delete thinking time" onClick={() => onDelete(block.id)}>
        <Trash size={16} weight="bold" />
      </button>
    </article>
  );
}
