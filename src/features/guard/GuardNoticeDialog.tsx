import { Pause, WarningOctagon, X } from "@phosphor-icons/react";
import { ToolLogo } from "../../components/ToolLogo";
import type { QuietAction } from "../../domain/schedule";
import type { DisplayTool } from "../../domain/targets";

export type GuardPrompt = {
  key: string;
  names: string;
  attemptCount: number;
  tools: DisplayTool[];
};

export function GuardNoticeDialog({
  action,
  onDismiss,
  onPause,
  prompt,
}: {
  action: QuietAction;
  onDismiss: () => void;
  onPause: () => void;
  prompt: GuardPrompt;
}) {
  return (
    <div className="hm-guard-backdrop" role="presentation">
      <section className="hm-guard-dialog" role="alertdialog" aria-modal="true" aria-label="AI shortcut warning">
        <button className="hm-guard-close" type="button" aria-label="Dismiss warning" onClick={onDismiss}>
          <X size={18} weight="bold" />
        </button>

        <div className="hm-guard-icon">
          <WarningOctagon size={28} weight="fill" />
        </div>

        <div>
          <h2>Stop generating. Start thinking.</h2>
          <p>
            {prompt.names} {prompt.tools.length > 1 ? "are" : "is"} open right now. That looks like outsourcing thought with extra steps.
          </p>
        </div>

        <div className="hm-guard-tool-list">
          {prompt.tools.slice(0, 4).map((tool) => (
            <span className="hm-guard-tool" key={tool.id}>
              <ToolLogo size="sm" tool={tool} />
              <span>{tool.label}</span>
            </span>
          ))}
        </div>

        <div className="hm-guard-actions">
          <button className="hm-dark-button" type="button" onClick={onDismiss}>
            I'll think
          </button>
          <button className="hm-ghost-button" type="button" onClick={onPause}>
            <Pause size={16} weight="bold" />
            Pause 15
          </button>
        </div>

        <small>{guardFootnote(action, prompt.attemptCount)}</small>
      </section>
    </div>
  );
}

function guardFootnote(action: QuietAction, attemptCount: number) {
  if (action === "strict_close") return "Strict mode is closing selected AI targets now.";
  if (action === "close_after_warnings") return `Warning ${Math.min(attemptCount, 3)} of 3. Third strike closes the shortcut.`;
  return "Human Mode interrupted. Nothing was closed yet.";
}
