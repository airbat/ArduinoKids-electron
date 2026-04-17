---
type: index
title: "ArduinoKids Wiki"
created: 2026-04-17
updated: 2026-04-17
tags: [meta, index]
status: developing
---

# ArduinoKids Wiki

Educational visual programming IDE for Arduino microcontrollers. Block-based coding (Blockly) → C++ generation → compile & flash via arduino-cli.

> **Convention**: filenames use `lowercase-with-dashes`. Folders use `lowercase-with-dashes`. Tags use `lowercase`.

## Overview
- [[overview]] — App overview, tech stack, core user flow

## Architecture
- [[architecture/overview]] — System layers and component map
- [[architecture/electron-layer]] — Electron main process, IPC, integrity checks
- [[architecture/frontend]] — React 19 + Vite, component tree
- [[architecture/backend]] — Express server, arduino-cli integration
- [[architecture/data-flow]] — End-to-end data flow (blocks → binary on board)

## Blocks System
- [[blocks/overview]] — How Blockly is integrated
- [[blocks/custom-blocks]] — arduinoBlocks.js: block definitions
- [[blocks/code-generation]] — generators.js: blocks → Arduino C++
- [[blocks/toolbox]] — Toolbox categories and configuration

## Features
- [[features/flash-workflow]] — Compile + upload pipeline
- [[features/serial-monitor]] — Web Serial API integration
- [[features/project-management]] — Save/load/import/export projects
- [[features/i18n]] — FR/EN/ES/DE internationalization
- [[features/tutorials]] — Tutorial mode and example projects

## Entities
- [[entities/arduino-cli]] — Bundled arduino-cli binary
- [[entities/blockly]] — Blockly 12 library
- [[entities/electron]] — Electron 37 framework

## Meta
- [[meta/dashboard]] — Live wiki status
- [[meta/lint-report-2026-04-17]] — First lint report
