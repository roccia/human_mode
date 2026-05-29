const LOGO_BY_TOOL_ID: Record<string, LogoSeed> = {
  "chatgpt-web": { fallback: "CG", color: "#11110f" },
  "chatgpt-app": { fallback: "OA", color: "#11110f" },
  "claude-web": { fallback: "CL", color: "#d7664f" },
  "claude-desktop": { fallback: "CL", color: "#d7664f" },
  "codex-app": { fallback: "CX", color: "#11110f" },
  cursor: { fallback: "CU", color: "#4868ef" },
  windsurf: { fallback: "WS", color: "#247a8f" },
  "deepseek-web": { fallback: "DS", color: "#3e6ae1" },
  "deepseek-app": { fallback: "DS", color: "#3e6ae1" },
  "doubao-web": { fallback: "DB", color: "#121210" },
  "doubao-app": { fallback: "DB", color: "#121210" },
  "gemini-web": { fallback: "GE", color: "#3568d4" },
  perplexity: { fallback: "PX", color: "#167b7a" },
  copilot: { fallback: "CP", color: "#24292f" },
  qwen: { fallback: "QW", color: "#6a55d9" },
  kimi: { fallback: "KM", color: "#3d70e8" },
  grok: { fallback: "GR", color: "#11110f" },
  poe: { fallback: "PO", color: "#11110f" },
  mistral: { fallback: "MI", color: "#f2a900" },
  phind: { fallback: "PH", color: "#3068e8" },
  you: { fallback: "YO", color: "#c44536" },
  "character-ai": { fallback: "CA", color: "#11110f" },
  openrouter: { fallback: "OR", color: "#11110f" },
  huggingchat: { fallback: "HF", color: "#f2b544" },
  "claude-code": { fallback: "CL", color: "#d7664f" },
  "codex-cli": { fallback: "CX", color: "#11110f" },
  "gemini-cli": { fallback: "GE", color: "#3568d4" },
  aider: { fallback: "AI", color: "#11110f" },
  opencode: { fallback: "OC", color: "#11110f" },
  ollama: { fallback: "OL", color: "#11110f" },
  "lm-studio": { fallback: "LM", color: "#121210" },
  jan: { fallback: "JA", color: "#11110f" },
  gpt4all: { fallback: "G4", color: "#4c5f50" },
  anythingllm: { fallback: "AL", color: "#603ec9" },
  "open-webui": { fallback: "OW", color: "#11110f" },
  "llama-cpp": { fallback: "LC", color: "#24292f" },
  localai: { fallback: "LA", color: "#346538" },
  vllm: { fallback: "VL", color: "#1f6c9f" },
  "ai-editor-extensions": { fallback: "EX", color: "#24292f" },
};

export type ToolLogoSeed = {
  fallback: string;
  color: string;
};

type LogoSeed = {
  fallback: string;
  color: string;
};

export function toolLogoSeed(tool: { id: string; label: string; aliases: string[] }): ToolLogoSeed {
  const seed = LOGO_BY_TOOL_ID[tool.id] ?? logoFromAliases(tool);
  return {
    fallback: seed.fallback,
    color: seed.color,
  };
}

function logoFromAliases(tool: { label: string; aliases: string[] }): LogoSeed {
  return {
    fallback: initials(tool.label),
    color: "#11110f",
  };
}

function initials(label: string) {
  const parts = label.replace(/[^a-z0-9 ]/gi, " ").trim().split(/\s+/);
  return (parts[0]?.[0] ?? "A").concat(parts[1]?.[0] ?? parts[0]?.[1] ?? "I").toUpperCase();
}
