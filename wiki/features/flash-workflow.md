---
type: concept
title: "Flash Workflow"
created: 2026-04-17
updated: 2026-04-17
tags: [features, flash, arduino-cli]
status: developing
---

# Flash Workflow

The flash workflow compiles Blockly-generated C++ and uploads the resulting binary to a connected Arduino board.

## Steps

1. **Generate code** — `ArduinoGenerator.workspaceToCode()` produces a `.ino` sketch string
2. **POST /compile** — `src/api/flashApi.js` sends the sketch to the Express backend
3. **Compile** — Backend writes sketch to a temp directory, invokes `arduino-cli compile --fqbn arduino:avr:uno`
4. **POST /upload** — Frontend sends selected serial port
5. **Upload** — Backend invokes `arduino-cli upload -p /dev/ttyUSB0 --fqbn arduino:avr:uno`
6. **Output** — Backend streams stdout/stderr; FlashPanel displays success or error

## UI: FlashPanel

- Board selector (UNO, Nano, ...)
- Port selector (populated via IPC call to main process)
- Compile button / Upload button
- Output terminal area

## Error Cases

- No board connected → port list empty
- Compile error → arduino-cli stderr shown in output panel
- Upload error → wrong port or board type mismatch

## Related

- [[architecture/backend]]
- [[architecture/data-flow]]
- [[entities/arduino-cli]]
