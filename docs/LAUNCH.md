# Launch Checklist

This document tracks the GitHub and launch-channel setup that cannot be fully
represented in source files.

## GitHub Repository

Recommended repository description:

```text
A local-first macOS app that adds a speed bump before reflexive AI use.
```

Recommended topics:

```text
macos
tauri
rust
react
typescript
ai-blocker
focus
productivity
local-first
chatgpt
claude
cursor
ollama
privacy
open-source
```

Social preview source:

```text
assets/social-preview.png
```

Upload path:

```text
Repo -> Settings -> Social preview -> Edit
```

## Release

Release target:

```text
v0.1.0
```

Assets to upload:

```text
src-tauri/target/release/bundle/dmg/Human Mode_0.1.0_aarch64.dmg
```

Release note draft:

```text
Human Mode v0.1.0 is the first macOS preview build.

It can set no-AI quiet hours, watch common AI apps and websites, notify or warn
when they are opened, and close selected targets depending on the selected
response level.

This is a local-first app. It has no account, backend, telemetry, uploads, or
prompt logging.
```

## Suggested Good First Issues

Create these manually or through GitHub once the repository is ready for
contributors:

- Add Brave browser tab detection
- Add Arc browser tab detection
- Add Firefox support
- Add Raycast AI detection
- Add customizable warning copy
- Improve menu bar icon states

Labels:

```text
good first issue
help wanted
```

Each issue should include:

- Context
- Expected behavior
- Files or modules likely involved
- Acceptance criteria
- Local verification command

## Launch Posts

Hacker News:

```text
Show HN: Human Mode - a macOS app that blocks AI tools during quiet hours
```

Reddit / SideProject:

```text
I built a Mac app because I kept opening ChatGPT before thinking for 30 seconds
```

Short description:

```text
Human Mode is a local-first macOS app that watches common AI apps, browser tabs,
CLI tools, editor extensions, and local model tools during scheduled no-AI
hours. It can notify, warn, or close selected targets depending on how strict
you want it to be.
```

Privacy line:

```text
No account, backend, telemetry, uploads, or prompt logging.
```
