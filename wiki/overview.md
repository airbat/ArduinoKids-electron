---
type: concept
title: "ArduinoKids — App Overview"
created: 2026-04-17
updated: 2026-04-17
tags: [overview, architecture]
status: developing
---

# ArduinoKids — App Overview

ArduinoKids is a desktop app for children learning Arduino programming. Users build programs by dragging visual blocks; the app generates C++ code, compiles it, and flashes it to a connected Arduino board — no manual coding required.

## Target Users
Children and beginners learning physical computing with Arduino UNO / Nano boards. Designed with French as primary language (ES/EN/DE also supported).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop shell | [[entities/electron]] 37 |
| Frontend | React 19 + Vite 8 |
| Visual editor | [[entities/blockly]] 12 |
| Code display | CodeMirror 6 (C++ highlighting) |
| Backend API | Express 5 (local Node.js server) |
| Compile & flash | [[entities/arduino-cli]] (bundled binary) |
| Serial comms | Web Serial API |
| Storage | localStorage (projects), JSON/XML import-export |
| i18n | Custom dictionary system (FR/EN/ES/DE) |

## Core User Flow

1. User opens app → Blockly workspace loads in [[architecture/frontend|BlocklyEditor]]
2. User drags blocks from toolbox → C++ code appears live in [[architecture/frontend|CodePanel]]
3. User clicks "Flash" → [[features/flash-workflow]] compiles and uploads to board
4. User opens [[features/serial-monitor]] to observe board output

## Key Directories

```
src/          React frontend + Blockly integration
electron/     Electron main process + preload + IPC
server/       Express API wrapping arduino-cli
resources/    Bundled arduino-cli binaries (cross-platform)
```

See [[architecture/overview]] for the full layer diagram.

## Related

- [[architecture/overview]]
- [[architecture/frontend]]
- [[features/flash-workflow]]
- [[features/serial-monitor]]
- [[features/project-management]]
- [[features/tutorials]]
