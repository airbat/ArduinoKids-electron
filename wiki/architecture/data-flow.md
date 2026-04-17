---
type: concept
title: "Data Flow"
created: 2026-04-17
updated: 2026-04-17
tags: [architecture, data-flow]
status: developing
---

# Data Flow

End-to-end path from a user dragging a block to a program running on the Arduino board.

## Block → Code (real-time)

```
User drags block in BlocklyEditor
  → Blockly fires onChange event
  → ArduinoGenerator.workspaceToCode(workspace)
  → generators.js produces C++ string
  → CodePanel re-renders with new code (CodeMirror)
```

This is purely in-browser, synchronous, no network call.

## Code → Flashed Binary (on "Flash" click)

```
User clicks Flash in FlashPanel
  → FlashPanel calls flashApi.js
  → POST /compile  { code: "..." }  → Express server
  → server writes sketch to temp dir
  → child_process.spawn("arduino-cli", ["compile", ...])
  → arduino-cli produces .hex binary
  → POST /upload   { port: "/dev/ttyUSB0" } → Express server
  → child_process.spawn("arduino-cli", ["upload", ...])
  → binary flashed to board over USB
  → server streams stdout/stderr back in response
  → FlashPanel displays success/error output
```

## Serial Monitor

```
User opens SerialMonitor
  → webSerial.js requests navigator.serial.requestPort()
  → browser prompts user to select USB port
  → ReadableStream piped to terminal display
  → User types → WritableStream sends to board
```

Serial goes direct from renderer to board — does not pass through the Express server.

## Project Save/Load

```
Save:  BlocklyEditor.getXml() → JSON wrapper → localStorage.setItem(...)
Load:  localStorage.getItem(...) → BlocklyEditor.loadXml(xml)
Export: JSON/XML file download via Blob URL
Import: File input → FileReader → loadXml
```

## Related

- [[blocks/code-generation]]
- [[features/flash-workflow]]
- [[features/serial-monitor]]
- [[features/project-management]]
