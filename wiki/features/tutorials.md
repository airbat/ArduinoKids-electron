---
type: concept
title: "Tutorials & Examples"
created: 2026-04-17
updated: 2026-04-17
tags: [features, tutorials]
status: seed
---

# Tutorials & Examples

Two mechanisms for guided learning: a structured tutorial mode and a library of pre-built example projects.

## Tutorial Mode

`TutorialPanel` component provides step-by-step guided lessons. Known examples:
- Blink LED
- Button input
- Light sensor reading

> [!gap] How tutorial steps are defined (hardcoded, JSON config?) not yet documented.

## Example Projects

`src/utils/examples.js` contains pre-built Blockly workspace XML for common Arduino projects. Exposed via the `ExamplePicker` modal. These are likely oriented around the Elegoo Starter Kit UNO components.

## Related

- [[features/project-management]]
- [[blocks/toolbox]]
