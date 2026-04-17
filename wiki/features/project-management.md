---
type: concept
title: "Project Management"
created: 2026-04-17
updated: 2026-04-17
tags: [features, storage]
status: seed
---

# Project Management

Users can save, load, import, and export Blockly projects.

## Storage

`src/storage/projects.js` persists projects to `localStorage`. Each project is stored as a JSON object wrapping the Blockly workspace XML.

## Operations

| Operation | Mechanism |
|-----------|-----------|
| Save | `localStorage.setItem(name, JSON.stringify({ xml, name, date }))` |
| Load | `localStorage.getItem(name)` → `BlocklyEditor.loadXml()` |
| Export | Blob URL download as `.json` or `.xml` |
| Import | `<input type="file">` → `FileReader` → `loadXml()` |

## UI: ProjectPicker

Modal listing all saved projects. Select to load, delete, or export.

## UI: ExamplePicker

Modal listing pre-built example projects defined in `src/utils/examples.js`. Selecting one loads the example XML into the workspace.

## Related

- [[architecture/data-flow]]
- [[features/tutorials]]
