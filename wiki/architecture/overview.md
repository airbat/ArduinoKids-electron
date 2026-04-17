---
type: concept
title: "Architecture Overview"
created: 2026-04-17
updated: 2026-04-17
tags: [architecture]
status: developing
---

# Architecture Overview

ArduinoKids uses a three-layer architecture inside a single Electron process: a React frontend, a local Express backend, and the Electron shell bridging them.

## Layer Diagram

```
┌─────────────────────────────────────────────┐
│              Electron Shell                  │
│  main.js  ─── IPC ───  preload.js           │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│           React Frontend (Renderer)          │
│  BlocklyEditor → CodePanel → FlashPanel     │
│  SerialMonitor  ExamplePicker  TutorialPanel │
└────────────────┬────────────────────────────┘
                 │ HTTP (localhost)
┌────────────────▼────────────────────────────┐
│         Express Backend (Node.js)            │
│  /compile   /upload   /health               │
└────────────────┬────────────────────────────┘
                 │ child_process
┌────────────────▼────────────────────────────┐
│         arduino-cli (bundled binary)         │
│  compile → .hex   upload → USB board        │
└─────────────────────────────────────────────┘
```

## Layers

- [[electron-layer]] — App lifecycle, IPC, auto-update, binary integrity
- [[frontend]] — All UI components, Blockly workspace, state management
- [[backend]] — REST API wrapping arduino-cli, port detection
- [[data-flow]] — How a block change becomes a flashed binary

## Communication Patterns

| From | To | Mechanism |
|------|----|-----------|
| Renderer | Backend | HTTP fetch (flashApi.js) |
| Renderer | Main | Electron IPC (contextBridge) |
| Backend | arduino-cli | child_process.spawn |
| Board | Renderer | Web Serial API (direct from renderer) |

## Build & Packaging

- Vite 8 builds the renderer bundle
- Electron Forge packages into platform installers
- arduino-cli binary bundled in `resources/` with SHA256 checksum verification at startup
