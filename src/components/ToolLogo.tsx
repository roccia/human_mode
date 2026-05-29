import type { CSSProperties } from "react";
import { toolLogoSeed } from "../domain/toolLogos";
import type { DisplayTool } from "../domain/targets";

export function ToolLogo({ size = "md", tool }: { size?: "sm" | "md"; tool: DisplayTool }) {
  const logo = toolLogoSeed(tool);

  return (
    <span
      aria-hidden="true"
      className={`hm-tool-logo hm-tool-logo-${size}`}
      style={{ "--hm-tool-logo-color": logo.color } as CSSProperties}
    >
      <span className="hm-tool-logo-fallback">{logo.fallback}</span>
    </span>
  );
}
