import { ToolLogo } from "../../components/ToolLogo";
import type { FrontmostContext } from "../../domain/monitor";
import { isActiveUse, statusLabel, type DisplayTool } from "../../domain/targets";

export function CurrentTargets({ frontmost, tools }: { frontmost: FrontmostContext; tools: DisplayTool[] }) {
  if (tools.length === 0) {
    return (
      <div className="hm-empty-state">
        <strong>No AI shortcut is open.</strong>
        <p>Suspiciously healthy.</p>
      </div>
    );
  }

  return (
    <div className="hm-target-list">
      {tools.map((tool) => {
        const active = isActiveUse(tool, frontmost);

        return (
          <article className="hm-target-row" key={tool.id}>
            <ToolLogo tool={tool} />
            <div>
              <strong>{tool.label}</strong>
              <small>{tool.detail}</small>
            </div>
            <span className={active ? "hm-status-pill hm-status-pill-hot" : "hm-status-pill"}>
              {active ? "Active" : statusLabel(tool)}
            </span>
          </article>
        );
      })}
    </div>
  );
}
