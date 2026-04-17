---
type: entity
title: "Electron"
created: 2026-04-17
updated: 2026-04-17
tags: [entity, electron]
status: developing
---

# Electron

Cross-platform desktop app framework (Chromium + Node.js). ArduinoKids uses Electron 37 with Electron Forge for packaging.

## Role in ArduinoKids

- Wraps the React/Vite renderer in a native desktop window
- Provides Node.js access for: spawning the Express server, file I/O, serial port enumeration
- Bridges renderer ↔ main process via IPC (contextBridge)
- Packages the app with bundled arduino-cli binary for distribution

## Process Model

| Process | File | Capabilities |
|---------|------|-------------|
| Main | `electron/main.js` | Full Node.js, OS access |
| Preload | `electron/preload.js` | Selective IPC exposure |
| Renderer | React app | Browser APIs + exposed IPC |

## Packaging

`@electron-forge/` handles builds. Config in `forge.config.cjs`. Outputs platform-specific installers to `out/`.

## Related

- [[architecture/electron-layer]]
- [[architecture/overview]]
