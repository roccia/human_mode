import { X } from "@phosphor-icons/react";
import { ToolLogo } from "../../components/ToolLogo";
import type { BrowserTabScan } from "../../domain/monitor";
import { browserStatusText, statusLabel, type DetectionCategory, type DisplayTool } from "../../domain/targets";

const WATCHLIST_COLUMNS: DetectionCategory[][] = [
  ["Web", "CLI"],
  ["App", "Editor", "Local"],
];

export function WatchlistDialog({
  browserScan,
  displayTools,
  onClose,
  onToggle,
  selectedToolIds,
}: {
  browserScan: BrowserTabScan;
  displayTools: DisplayTool[];
  onClose: () => void;
  onToggle: (id: string) => void;
  selectedToolIds: Set<string>;
}) {
  const browserStatus = browserStatusText(browserScan);

  return (
    <div className="hm-modal-backdrop" role="presentation">
      <section className="hm-modal" role="dialog" aria-modal="true" aria-label="Human Mode watchlist">
        <header className="hm-modal-header">
          <div>
            <h2>Watchlist</h2>
            <p>The usual suspects. Apps, CLI tools, and web tabs that make thinking suspiciously optional.</p>
          </div>
          <span className="hm-modal-scan-state">{browserStatus}</span>
          <button className="hm-icon-button" type="button" aria-label="Close watchlist" onClick={onClose}>
            <X size={18} weight="bold" />
          </button>
        </header>

        <div className="hm-watchlist-columns">
          {WATCHLIST_COLUMNS.map((categories) => (
            <div className="hm-watchlist-column" key={categories.join("-")}>
              {categories.map((category) => {
                const categoryTools = displayTools.filter((tool) => tool.category === category);
                const selectedCount = categoryTools.filter((tool) => selectedToolIds.has(tool.id)).length;

                return (
                  <section className="hm-watchlist-section" key={category}>
                    <div className="hm-watchlist-section-head">
                      <h3>{category}</h3>
                      <span>{selectedCount}/{categoryTools.length}</span>
                    </div>
                    <div className="hm-watchlist-items">
                      {categoryTools.map((tool) => {
                        const selected = selectedToolIds.has(tool.id);
                        const stateText = selected ? statusLabel(tool) : "Off";

                        return (
                          <label className={selected ? "hm-watchlist-item" : "hm-watchlist-item hm-watchlist-item-off"} key={tool.id}>
                            <input checked={selected} type="checkbox" onChange={() => onToggle(tool.id)} />
                            <ToolLogo size="sm" tool={tool} />
                            <span className="hm-watchlist-name">
                              <strong>{tool.label}</strong>
                              <small>{tool.description}</small>
                            </span>
                            <small className="hm-watchlist-signals">{tool.aliases.join(", ")}</small>
                            <em title={selected ? tool.detail : "Not watched"}>{stateText}</em>
                          </label>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
