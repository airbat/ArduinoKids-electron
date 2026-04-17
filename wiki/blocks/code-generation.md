---
type: concept
title: "Code Generation"
created: 2026-04-17
updated: 2026-04-17
tags: [blocks, code-generation]
status: seed
---

# Code Generation

`src/blocks/generators.js` (20 KB) maps each custom block type to a C++ code fragment. `src/blocks/generator.js` (10 KB) provides the `ArduinoGenerator` base class.

## ArduinoGenerator

Extends Blockly's `CodeGenerator`. Overrides `workspaceToCode()` to produce a complete Arduino sketch:

```cpp
// preamble (includes, global vars)

void setup() {
  // setup() blocks
}

void loop() {
  // loop() blocks
}
```

> [!gap] Exact preamble/include logic not yet documented. Read generator.js.

## Generator Registration

```js
ArduinoGenerator['arduino_digital_write'] = function(block) {
  const pin = ArduinoGenerator.valueToCode(block, 'PIN', ORDER_ATOMIC);
  const value = ArduinoGenerator.valueToCode(block, 'VALUE', ORDER_ATOMIC);
  return `digitalWrite(${pin}, ${value});\n`;
};
```

## Code Ordering

Blockly generators use operator precedence constants (ORDER_*) to decide when to wrap sub-expressions in parentheses.

## Related

- [[blocks/overview]]
- [[blocks/custom-blocks]]
- [[architecture/data-flow]]
