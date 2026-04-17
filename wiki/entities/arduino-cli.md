---
type: entity
title: "arduino-cli"
created: 2026-04-17
updated: 2026-04-17
tags: [entity, arduino-cli, tooling]
status: developing
---

# arduino-cli

The official Arduino command-line tool. ArduinoKids bundles it in `resources/` so users don't need to install it separately.

## Role in ArduinoKids

- Compiles `.ino` sketches to `.hex` binaries: `arduino-cli compile --fqbn <board>`
- Uploads binaries to boards over USB: `arduino-cli upload -p <port> --fqbn <board>`
- Invoked by the Express backend as a child process

## Bundled Binary

Located at `resources/arduino-cli` (platform-specific). A SHA256 checksum file is included; the Electron main process verifies integrity at startup before allowing compilation.

## Board Support

Supports FQBN (Fully Qualified Board Name) identifiers:
- `arduino:avr:uno` — Arduino UNO
- `arduino:avr:nano` — Arduino Nano

> [!gap] Full list of supported boards in this app not yet confirmed.

## Related

- [[architecture/backend]]
- [[features/flash-workflow]]
