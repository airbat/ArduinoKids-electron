---
type: concept
title: "Custom Block Definitions"
created: 2026-04-17
updated: 2026-04-17
tags: [blocks, blockly]
status: seed
---

# Custom Block Definitions

`src/blocks/arduinoBlocks.js` (29 KB) registers all Arduino-specific blocks with Blockly.

## Pattern

Each block follows this shape:

```js
Blockly.Blocks['arduino_digital_write'] = {
  init() {
    this.appendValueInput('PIN').setCheck('Number').appendField('digitalWrite');
    this.appendValueInput('VALUE').setCheck('Boolean');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
  }
};
```

## Known Block Groups

> [!gap] Full block inventory not yet documented. Read arduinoBlocks.js to enumerate all blocks and their inputs/outputs.

Suggested sections to fill in:
- Digital I/O blocks
- Analog I/O blocks
- Sensor blocks (LM35, TMP36, HC-SR04, light)
- Serial blocks
- Pin field blocks (pinFields.js)

## Related

- [[blocks/overview]]
- [[blocks/code-generation]]
- [[blocks/toolbox]]
