---
type: concept
title: "Serial Monitor"
created: 2026-04-17
updated: 2026-04-17
tags: [features, serial]
status: seed
---

# Serial Monitor

Real-time bidirectional communication with the Arduino board via the Web Serial API.

## Implementation

`src/serial/webSerial.js` wraps the browser's `navigator.serial` API. The renderer process connects directly to the board — no Express server involvement.

## Flow

1. User clicks "Connect" in SerialMonitor component
2. `navigator.serial.requestPort()` shows browser port picker
3. Port opened at selected baud rate (typically 9600)
4. `ReadableStream` piped to output display
5. User input sent via `WritableStream`

## Constraints

- Web Serial API requires a secure context (localhost qualifies in Electron)
- Only one consumer can hold the port open at a time — flashing requires closing the monitor first

> [!gap] Whether the app auto-closes the monitor before flashing is not yet confirmed.

## Related

- [[architecture/data-flow]]
- [[features/flash-workflow]]
