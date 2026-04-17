---
type: concept
title: "Electron Layer"
created: 2026-04-17
updated: 2026-04-17
tags: [architecture, electron]
status: seed
---

# Electron Layer

The Electron layer manages the desktop app lifecycle, exposes OS capabilities to the renderer via IPC, and enforces binary integrity for the bundled arduino-cli.

## Key Files

| File | Role |
|------|------|
| `electron/main.js` | App entry: window creation, server lifecycle, IPC handlers |
| `electron/preload.js` | contextBridge: exposes safe IPC APIs to renderer |

## Responsibilities

- **Window management** — BrowserWindow creation, sizing, dev tools
- **Backend lifecycle** — Starts/stops the Express server as a child process
- **IPC handlers** — File open/save dialogs, serial port enumeration (OS-level)
- **Binary integrity** — SHA256 checksum of `resources/arduino-cli` at startup
- **Auto-update** — (if configured) electron-updater integration

## Security Model

The preload script uses `contextBridge.exposeInMainWorld` to whitelist specific IPC channels. The renderer never has direct Node.js access.

## Related

- [[architecture/overview]]
- [[entities/electron]]
- [[features/flash-workflow]] (backend process startup)
