---
type: concept
title: "Blocks System Overview"
created: 2026-04-17
updated: 2026-04-17
tags: [blocks, blockly]
status: developing
---

# Blocks System Overview

The blocks system is the core of ArduinoKids. It defines custom Arduino-specific Blockly blocks and generates valid C++ from them.

## Components

| File | Role |
|------|------|
| `src/blocks/arduinoBlocks.js` | Block shape/UI definitions (29 KB) |
| `src/blocks/generators.js` | Code generation per block type (20 KB) |
| `src/blocks/generator.js` | `ArduinoGenerator` base class (10 KB) |
| `src/blocks/toolbox.js` | Toolbox category/block list config |
| `src/blocks/pinFields.js` | Custom field types for Arduino pin selection |
| `src/utils/elegooStarterUnoCategories.js` | Elegoo Starter Kit category definitions |

## How It Works

1. `arduinoBlocks.js` calls `Blockly.Blocks['block_name'] = { init() {...} }` for each custom block
2. `generators.js` registers `ArduinoGenerator['block_name'] = (block) => code` for each block
3. When the workspace changes, `generator.workspaceToCode()` walks the block tree and concatenates the generated C++ fragments
4. The result is a complete Arduino sketch with `setup()` and `loop()` functions

## Block Categories (inferred)

- **I/O** — pinMode, digitalWrite, digitalRead, analogRead, analogWrite
- **Control** — delay, if/else, loops (mapped from Blockly core)
- **Sensors** — LM35/TMP36 temperature, HC-SR04 ultrasonic, light sensor
- **Serial** — Serial.begin, Serial.print
- **Variables / Math / Logic** — from Blockly core blocks

> [!gap] Full category list not yet confirmed. Read toolbox.js to fill in.

## Related

- [[blocks/custom-blocks]]
- [[blocks/code-generation]]
- [[blocks/toolbox]]
- [[entities/blockly]]
