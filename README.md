<p align="center">
  <img src="./src/assets/human-mode-mark.png" width="88" alt="Human Mode logo">
</p>

<h1 align="center">Human Mode</h1>

<p align="center">
  <em>Stop generating. Start thinking.</em>
</p>

<p align="center">
  Human Mode is a small desktop app for anyone who has caught themselves asking
  AI before even trying to think.
</p>

<p align="center">
  <a href="https://github.com/roccia/human_mode/actions/workflows/ci.yml">
    <img alt="CI" src="https://img.shields.io/github/actions/workflow/status/roccia/human_mode/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=171717">
  </a>
  <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-9ccc2e?style=for-the-badge&labelColor=171717">
  <img alt="Tauri v2" src="https://img.shields.io/badge/Tauri-v2-9ccc2e?style=for-the-badge&labelColor=171717">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-9ccc2e?style=for-the-badge&labelColor=171717">
  <img alt="Rust stable" src="https://img.shields.io/badge/Rust-stable-9ccc2e?style=for-the-badge&labelColor=171717">
</p>

<p align="center">
  <img alt="TypeScript typecheck passing" src="https://img.shields.io/badge/typecheck-passing-9ccc2e?style=for-the-badge&labelColor=3c3c3c">
  <img alt="Frontend build passing" src="https://img.shields.io/badge/frontend_build-passing-9ccc2e?style=for-the-badge&labelColor=3c3c3c">
  <img alt="Rust tests passing" src="https://img.shields.io/badge/rust_tests-9_passing-9ccc2e?style=for-the-badge&labelColor=3c3c3c">
  <img alt="Clippy passing" src="https://img.shields.io/badge/clippy-clean-9ccc2e?style=for-the-badge&labelColor=3c3c3c">
  <img alt="DMG bundle passing" src="https://img.shields.io/badge/dmg_bundle-passing-9ccc2e?style=for-the-badge&labelColor=3c3c3c">
</p>

<p align="center">
  <strong>AI is useful. Dependence is boring.</strong><br>
  A quiet-hours switch for your AI reflex.
</p>

<p align="center">
  <strong>No account. No backend. No telemetry. No uploads.</strong><br>
  Detection, schedules, usage stats, and enforcement run on your machine.
</p>

---

## Why This Exists

Every week, something new shows up promising to do more of the thinking for us.

Prompts got better. Agents got louder. MCP arrived. Skills arrived. Local models
got easier. Coding assistants got more confident. Tools like OpenClaw keep
pushing the same idea forward: let software handle more of the problem.

A lot of that is genuinely useful.

But the habit is getting strange.

What should I eat? Ask AI.

How should I reply? Ask AI.

Can you explain this homework? Ask AI.

Can you debug this project? Ask AI.

Can you plan the feature, name the product, write the pitch, review the code,
make the decision?

Ask AI first. Think later. Maybe.

Human Mode is a small attempt to reverse that order.

It does not try to ban AI. It does not pretend to be a serious security product.
It is not here to shame anyone for using good tools.

It just creates a little resistance at the exact moment when your brain is about
to outsource the first draft of thought.

Set a no-AI window. Pick the apps, CLI tools, editor assistants, local models,
and websites you want watched. When you reach for them during quiet hours,
Human Mode notices.

Sometimes it reminds you.

Sometimes it warns you.

Sometimes it closes the thing.

That is the whole product: a small, slightly annoying pause before the prompt
box opens.

Enough time to ask:

Can I try first?

## What It Does

Human Mode keeps the mechanism simple.

Choose a schedule. Choose what to watch. Choose how strict it should be.

During quiet hours, it can notify you, warn you, pause itself when you mean to
use AI, or close selected targets after repeated attempts.

## The Control Surface

| Mode | What happens |
| --- | --- |
| Notify | Human Mode tells you when a watched AI tool is open. Nothing gets closed. |
| Warn first | You get a few chances to back out before Human Mode steps in. |
| Close after warnings | Selected apps or tabs get closed after repeated quiet-hour attempts. |
| Pause | Temporarily allow AI when you actually mean to use it. |

## Signals Human Mode Watches

| Surface | Current behavior |
| --- | --- |
| Desktop apps | Matches known macOS app bundle paths. |
| CLI tools | Matches known terminal agents from process names and arguments. |
| Browser tabs | Reads supported browser tab URLs/titles where the OS allows it. |
| Editor extensions | Detects installed AI coding extensions in common extension folders. |
| Local model tools | Detects common local model apps and runtimes such as Ollama and LM Studio. |

Human Mode watches the usual suspects without a browser extension or cloud
account.

## Built-In Watchlist

This is the starter catalog Human Mode knows how to notice today. The list is
intentionally explicit: App, CLI, Web, editor extensions, and local model tools
are separate because they are detected through different OS signals.

### Apps

| Tool | Detection |
| --- | --- |
| <img src="https://www.google.com/s2/favicons?domain=openai.com&sz=64" width="18" alt=""> ChatGPT App | macOS app bundle |
| <img src="https://www.google.com/s2/favicons?domain=openai.com&sz=64" width="18" alt=""> Codex Desktop | macOS app bundle |
| <img src="https://www.google.com/s2/favicons?domain=claude.ai&sz=64" width="18" alt=""> Claude Desktop | macOS app bundle |
| <img src="https://www.google.com/s2/favicons?domain=cursor.com&sz=64" width="18" alt=""> Cursor | macOS app bundle |
| <img src="https://www.google.com/s2/favicons?domain=windsurf.com&sz=64" width="18" alt=""> Windsurf | macOS app bundle |
| <img src="https://www.google.com/s2/favicons?domain=deepseek.com&sz=64" width="18" alt=""> DeepSeek | macOS app bundle |
| <img src="https://www.google.com/s2/favicons?domain=doubao.com&sz=64" width="18" alt=""> Doubao | macOS app bundle |

### Web

| Tool | Domains |
| --- | --- |
| <img src="https://www.google.com/s2/favicons?domain=chatgpt.com&sz=64" width="18" alt=""> ChatGPT | `chatgpt.com`, `chat.openai.com` |
| <img src="https://www.google.com/s2/favicons?domain=claude.ai&sz=64" width="18" alt=""> Claude | `claude.ai` |
| <img src="https://www.google.com/s2/favicons?domain=deepseek.com&sz=64" width="18" alt=""> DeepSeek | `deepseek.com` |
| <img src="https://www.google.com/s2/favicons?domain=doubao.com&sz=64" width="18" alt=""> Doubao | `doubao.com`, `doubao.com.cn` |
| <img src="https://www.google.com/s2/favicons?domain=gemini.google.com&sz=64" width="18" alt=""> Gemini | `gemini.google.com`, `bard.google.com` |
| <img src="https://www.google.com/s2/favicons?domain=kimi.moonshot.cn&sz=64" width="18" alt=""> Kimi | `kimi.moonshot.cn` |
| <img src="https://www.google.com/s2/favicons?domain=qwen.ai&sz=64" width="18" alt=""> Qwen | `qwen.ai`, `chat.qwen.ai`, `tongyi.aliyun.com` |
| <img src="https://www.google.com/s2/favicons?domain=perplexity.ai&sz=64" width="18" alt=""> Perplexity | `perplexity.ai` |
| <img src="https://www.google.com/s2/favicons?domain=grok.com&sz=64" width="18" alt=""> Grok | `grok.com`, `x.ai` |
| <img src="https://www.google.com/s2/favicons?domain=copilot.microsoft.com&sz=64" width="18" alt=""> Copilot | `copilot.microsoft.com` |
| <img src="https://www.google.com/s2/favicons?domain=poe.com&sz=64" width="18" alt=""> Poe | `poe.com` |
| <img src="https://www.google.com/s2/favicons?domain=mistral.ai&sz=64" width="18" alt=""> Mistral | `chat.mistral.ai` |
| <img src="https://www.google.com/s2/favicons?domain=phind.com&sz=64" width="18" alt=""> Phind | `phind.com` |
| <img src="https://www.google.com/s2/favicons?domain=you.com&sz=64" width="18" alt=""> You.com | `you.com` |
| <img src="https://www.google.com/s2/favicons?domain=character.ai&sz=64" width="18" alt=""> Character.AI | `character.ai` |
| <img src="https://www.google.com/s2/favicons?domain=openrouter.ai&sz=64" width="18" alt=""> OpenRouter | `openrouter.ai` |
| <img src="https://www.google.com/s2/favicons?domain=huggingface.co&sz=64" width="18" alt=""> HuggingChat | `huggingface.co` |

### CLI Tools

| Tool | Commands |
| --- | --- |
| <img src="https://www.google.com/s2/favicons?domain=openai.com&sz=64" width="18" alt=""> Codex CLI | `codex` |
| <img src="https://www.google.com/s2/favicons?domain=claude.ai&sz=64" width="18" alt=""> Claude Code | `claude`, `claude-code` |
| <img src="https://www.google.com/s2/favicons?domain=gemini.google.com&sz=64" width="18" alt=""> Gemini CLI | `gemini` |
| <img src="https://www.google.com/s2/favicons?domain=aider.chat&sz=64" width="18" alt=""> Aider | `aider` |
| <img src="https://www.google.com/s2/favicons?domain=opencode.ai&sz=64" width="18" alt=""> OpenCode | `opencode` |

### Editor Extensions

| Extension family | Detection |
| --- | --- |
| <img src="https://www.google.com/s2/favicons?domain=github.com&sz=64" width="18" alt=""> GitHub Copilot / Copilot Chat | VS Code, Cursor, and Windsurf extension folders |
| <img src="https://www.google.com/s2/favicons?domain=cline.bot&sz=64" width="18" alt=""> Cline | VS Code, Cursor, and Windsurf extension folders |
| <img src="https://www.google.com/s2/favicons?domain=roocode.com&sz=64" width="18" alt=""> Roo Code | VS Code, Cursor, and Windsurf extension folders |
| <img src="https://www.google.com/s2/favicons?domain=continue.dev&sz=64" width="18" alt=""> Continue | VS Code, Cursor, and Windsurf extension folders |
| <img src="https://www.google.com/s2/favicons?domain=tabnine.com&sz=64" width="18" alt=""> Tabnine | VS Code, Cursor, and Windsurf extension folders |
| <img src="https://www.google.com/s2/favicons?domain=codeium.com&sz=64" width="18" alt=""> Codeium / Windsurf | VS Code, Cursor, and Windsurf extension folders |
| <img src="https://www.google.com/s2/favicons?domain=sourcegraph.com&sz=64" width="18" alt=""> Sourcegraph Cody | VS Code, Cursor, and Windsurf extension folders |
| <img src="https://www.google.com/s2/favicons?domain=qodo.ai&sz=64" width="18" alt=""> Qodo | VS Code, Cursor, and Windsurf extension folders |
| <img src="https://www.google.com/s2/favicons?domain=visualstudio.microsoft.com&sz=64" width="18" alt=""> IntelliCode | VS Code, Cursor, and Windsurf extension folders |
| <img src="https://www.google.com/s2/favicons?domain=supermaven.com&sz=64" width="18" alt=""> Supermaven | VS Code, Cursor, and Windsurf extension folders |
| <img src="https://www.google.com/s2/favicons?domain=augmentcode.com&sz=64" width="18" alt=""> Augment Code | VS Code, Cursor, and Windsurf extension folders |

### Local Model Tools

| Tool | Detection |
| --- | --- |
| <img src="https://www.google.com/s2/favicons?domain=ollama.com&sz=64" width="18" alt=""> Ollama | `ollama` process / command |
| <img src="https://www.google.com/s2/favicons?domain=lmstudio.ai&sz=64" width="18" alt=""> LM Studio | macOS app bundle / command |
| <img src="https://www.google.com/s2/favicons?domain=jan.ai&sz=64" width="18" alt=""> Jan | macOS app bundle / command |
| <img src="https://www.google.com/s2/favicons?domain=gpt4all.io&sz=64" width="18" alt=""> GPT4All | macOS app bundle / command |
| <img src="https://www.google.com/s2/favicons?domain=anythingllm.com&sz=64" width="18" alt=""> AnythingLLM | macOS app bundle / command |
| <img src="https://www.google.com/s2/favicons?domain=openwebui.com&sz=64" width="18" alt=""> Open WebUI | `open-webui` process / command |
| <img src="https://www.google.com/s2/favicons?domain=github.com&sz=64" width="18" alt=""> llama.cpp | `llama-server`, `llama-cli`, `llama.cpp` |
| <img src="https://www.google.com/s2/favicons?domain=localai.io&sz=64" width="18" alt=""> LocalAI | `local-ai`, `localai` |
| <img src="https://www.google.com/s2/favicons?domain=vllm.ai&sz=64" width="18" alt=""> vLLM | `vllm` |

## Verification Snapshot

The current open-source prep was checked locally with TypeScript, Vite, Rust
tests, Clippy, and a macOS DMG build.

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passing |
| `npm run build` | Passing |
| `cd src-tauri && cargo fmt --check` | Passing |
| `cd src-tauri && cargo test` | 8 passing |
| `cd src-tauri && cargo clippy --all-targets -- -D warnings` | Passing |
| `npm run tauri:build` | macOS app and DMG built |

Current DMG output path after a local build:

```text
src-tauri/target/release/bundle/dmg/Human Mode_0.1.0_aarch64.dmg
```

## Privacy Boundary

Human Mode is local-first.

- No account.
- No backend.
- No telemetry.
- No analytics pipeline.
- No prompt logging.
- No chat collection.
- No file scanning.
- No cookie, credential, or token collection.
- No upload of browser tabs, process lists, schedules, settings, or usage stats.

The point is to reclaim thought, not build another creepy watcher.

Detection and enforcement run in your local OS session. Browser detection reads
tab URLs and titles only where the operating system and browser allow it, and it
does not send that data anywhere. See [PRIVACY.md](PRIVACY.md) and
[docs/PERMISSIONS.md](docs/PERMISSIONS.md).

## Platform Status

| Platform | Status |
| --- | --- |
| macOS | Primary development target. App, tray, process scan, AppleScript browser scan, notifications, and DMG build are active. |

Human Mode is pre-release software. The current release is macOS-only.

## Development

Prerequisites:

- Node.js 20 or newer.
- Rust stable.
- Tauri v2 macOS prerequisites.

Install dependencies:

```sh
npm ci
```

Run the web UI:

```sh
npm run dev
```

Run the desktop app:

```sh
npm run tauri dev
```

Build:

```sh
npm run build
npm run tauri:build
```

## Project Structure

```text
src/
  domain/       app rules, target mapping, schedules, preferences
  features/     dashboard, guard notice, schedule, watchlist UI
  tauri/        typed Tauri command wrappers

src-tauri/src/
  commands.rs   command boundary exposed to React
  monitor.rs    background scan loop and cached state
  scanners/     process, installed app, browser, foreground scanners
  tray.rs       tray menu and tray popover wiring
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Detection model](docs/DETECTION.md)
- [Permissions](docs/PERMISSIONS.md)
- [Release process](docs/RELEASE.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)

## Contributing

Small, focused pull requests are welcome once the repository is public. Read
[CONTRIBUTING.md](CONTRIBUTING.md) before opening a PR.

Detection changes should be boring, documented, and honest about their limits.

## Security

Report security or privacy concerns privately. See [SECURITY.md](SECURITY.md).

## Final Irony

Yes, Human Mode was built entirely with AI.

We are aware.

Please clap responsibly.

## License

MIT. See [LICENSE](LICENSE).
