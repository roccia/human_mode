import { WarningCircle } from "@phosphor-icons/react";

export function InlineAlert({ text, tone = "error" }: { text: string; tone?: "error" | "warn" }) {
  return (
    <div className={tone === "warn" ? "hm-alert hm-alert-warn" : "hm-alert"} role="alert">
      <WarningCircle size={18} weight="bold" />
      <span>{text}</span>
    </div>
  );
}
