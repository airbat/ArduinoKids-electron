---
type: concept
title: "Blockly Toolbox"
created: 2026-04-17
updated: 2026-04-17
tags: [blocks, blockly]
status: seed
---

# Blockly Toolbox

`src/blocks/toolbox.js` defines which blocks appear in the sidebar palette and how they are grouped into categories.

## Structure

The toolbox is a JSON/XML configuration object passed to `Blockly.inject()`. Categories map to visual sections in the left panel.

> [!gap] Full category list and block membership not yet documented. Read toolbox.js.

## Elegoo Starter Kit Categories

`src/utils/elegooStarterUnoCategories.js` provides an alternative/extended toolbox configuration for Elegoo Starter Kit UNO boards. Likely swapped in when a specific board profile is selected.

## Related

- [[blocks/overview]]
- [[blocks/custom-blocks]]
- [[entities/blockly]]
