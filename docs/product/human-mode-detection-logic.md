# Human Mode Detection Logic

This document separates what the current prototype really detects from the later blocking model.

## Current Prototype

### Installed desktop apps

The native Rust bridge checks common install locations.

macOS:
- `/Applications/{App}.app`
- `~/Applications/{App}.app`

This only means the app exists on disk. It does not mean the app is open.

### Running desktop apps and CLI tools

The Rust bridge reads the process table with `sysinfo`.

Desktop app matching:
- Compare process executable path against known app executable signatures.
- Example: `/claude.app/contents/macos/claude`, `/cursor.app/contents/macos/cursor`.

CLI matching:
- Compare process command/name against known command names.
- Example: `codex`, `claude`, `gemini`, `aider`, `opencode`.
- Known app helper processes are excluded to avoid counting bundled helper processes as CLI use.

### Editor extensions

The native bridge now scans common extension directories for AI coding extensions.

Covered extension families:
- GitHub Copilot / Copilot Chat
- Cline
- Roo Code
- Continue
- Tabnine
- Codeium / Windsurf
- Sourcegraph Cody
- Qodo
- IntelliCode
- Supermaven
- Augment Code

This only means the extension is installed. It does not prove the extension is actively answering a prompt.

### Local model tools

The native bridge now detects common local model runtimes by app path, PATH command, or process signature.

Covered families:
- Ollama
- LM Studio
- Jan
- GPT4All
- AnythingLLM
- Open WebUI
- llama.cpp
- LocalAI
- vLLM

Active-use statistics only count these when the local tool or a terminal is foreground and recent input is detected.

### Web targets

The macOS build now reads open browser tabs through AppleScript for scriptable browsers.

Supported macOS browsers in V1:
- Safari
- Google Chrome
- Microsoft Edge
- Brave Browser
- Arc

The native bridge returns `Open tab` only when it can read a tab URL and match the host against an AI domain catalog. Known domains include `chatgpt.com`, `claude.ai`, `deepseek.com`, `doubao.com`, `gemini.google.com`, `kimi.moonshot.cn`, `qwen.ai`, `perplexity.ai`, `grok.com`, `copilot.microsoft.com`, `poe.com`, and `chat.mistral.ai`.

If the domain exists in the catalog but no matching tab is found, the UI should say `Rule only`, not `Installed`. If macOS blocks Automation access, the UI should say `Needs permission`.

### Active usage statistics

The UI separates:
- `Detected open`: an AI target is running or an AI website tab is open.
- `Active AI time`: the matching app/browser/terminal is foreground and the system has recent keyboard or mouse activity.

This avoids counting a background Codex or a forgotten browser tab as active use. Without a browser extension, the app cannot reliably know whether the user clicked "send" inside a web chat, so this remains a conservative OS-level estimate.

## How Browser Detection Should Work Without Extensions

No browser extension means the desktop app must use OS/browser surfaces. The reliable options are:

### macOS

Implemented in this build:
- AppleScript for scriptable browsers:
  - Chrome / Edge / Brave / Arc: read all window tab URLs.
  - Safari: read all window tab URLs.

Next fallback:
- Accessibility + Automation permissions.
- Accessibility fallback:
  - Read the focused browser window title and address field where available.

Limitations:
- Firefox is less scriptable via AppleScript. Accessibility or session files are fallback options.
- Browser URL reading requires user-granted privacy permissions.

## What Not To Rely On

### IP detection

IP-based detection is weak:
- AI sites use CDNs and shared infrastructure.
- QUIC, HTTP/3, DNS-over-HTTPS, and ECH reduce visibility.
- IP ranges change.

Use IP only as a weak signal, not a product-level rule.

### Route table blocking

Route table edits are too blunt:
- They can break unrelated traffic.
- They need elevated privileges.
- They are difficult to explain and reverse safely.

Prefer DNS sinkhole, local proxy, or hosts-file blocking if website blocking is needed.

## Recommended V1 Enforcement Model

1. Detect installed/running apps and CLI tools locally.
2. Detect foreground browser URL only after the user grants OS permissions.
3. Warn first.
4. After configured attempts, close the detected app or browser tab/window.
5. Treat DNS/hosts blocking as an optional stricter mode, not the default.
