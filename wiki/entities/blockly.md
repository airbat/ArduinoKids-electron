---
type: entity
title: "Blockly"
created: 2026-04-17
updated: 2026-04-17
tags: [entity, blockly]
status: developing
---

# Blockly

Google's open-source visual block programming library. ArduinoKids uses Blockly 12 (`blockly ^12.5.1`).

## Role in ArduinoKids

- Renders the drag-and-drop workspace in `BlocklyEditor`
- Provides core blocks (logic, loops, math, text, variables)
- Exposes `Blockly.Blocks` and `CodeGenerator` APIs for custom block registration
- Serializes/deserializes workspace state as XML

## Key APIs Used

| API | Purpose |
|-----|---------|
| `Blockly.inject(container, options)` | Mount workspace into DOM |
| `Blockly.Blocks['name'] = { init() }` | Register custom block shapes |
| `Blockly.serialization.workspaces.save/load` | XML state management |
| `CodeGenerator.workspaceToCode()` | Trigger code generation |

## Customization Points

- Custom blocks: [[blocks/custom-blocks]]
- Custom generator: [[blocks/code-generation]]
- Toolbox configuration: [[blocks/toolbox]]

## Related

- [[blocks/overview]]
- [[architecture/frontend]]
