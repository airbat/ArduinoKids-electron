---
type: concept
title: "Frontend Architecture"
created: 2026-04-17
updated: 2026-04-17
tags: [architecture, frontend, react]
status: developing
---

# Frontend Architecture

The renderer process is a React 19 single-page app built with Vite 8. It hosts the Blockly workspace and all UI panels.

## Component Tree (top-level)

```
App
├── BlocklyEditor       — Blockly workspace (drag-and-drop blocks)
├── CodePanel           — Live C++ code preview (CodeMirror 6)
├── FlashPanel          — Compile + upload controls
├── SerialMonitor       — Serial output / input panel
├── ExamplePicker       — Modal: pre-built example projects
├── ProjectPicker       — Modal: saved local projects
└── TutorialPanel       — Guided lesson mode
```

## State Management

No Redux/Zustand. State is lifted into App or managed locally per component. Blockly workspace state is the source of truth for the current program; it serializes to XML for storage.

## Key src/ Directories

| Path | Contents |
|------|----------|
| `src/components/` | All React components |
| `src/blocks/` | Blockly block definitions + code generators |
| `src/api/` | HTTP client to Express backend |
| `src/serial/` | Web Serial API wrapper |
| `src/storage/` | localStorage project persistence |
| `src/i18n/` | Language dictionaries |
| `src/utils/` | Example projects, Elegoo categories |

## Blockly Integration

[[entities/blockly]] is imported as an npm package. Custom blocks are defined in `src/blocks/arduinoBlocks.js` and registered via `Blockly.Blocks`. Code generation is handled by a custom `ArduinoGenerator` class. See [[blocks/overview]].

## Build

Vite 8 with React plugin. Entry: `index.html` → `src/main.jsx`. Output goes to `dist/renderer/`.

## Related

- [[blocks/overview]]
- [[features/flash-workflow]]
- [[features/serial-monitor]]
- [[features/i18n]]
- [[features/project-management]]
- [[features/tutorials]]
