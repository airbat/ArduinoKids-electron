---
type: concept
title: "Backend (Express + arduino-cli)"
created: 2026-04-17
updated: 2026-04-17
tags: [architecture, backend, express]
status: seed
---

# Backend (Express + arduino-cli)

A local Express 5 server runs as a child process of the Electron main process. It wraps [[entities/arduino-cli]] and exposes a simple REST API to the renderer.

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/health` | Liveness check |
| POST | `/compile` | Compile Blockly-generated C++ sketch |
| POST | `/upload` | Flash compiled binary to Arduino board |

> [!gap] Exact request/response shapes not yet documented. Read `server/` to fill in.

## arduino-cli Integration

The server invokes arduino-cli as a subprocess via `child_process.spawn`. The binary lives in `resources/arduino-cli` and its path is resolved at runtime based on platform.

## Port

Runs on localhost at a fixed (or dynamically assigned) port. The renderer's `src/api/flashApi.js` targets this port.

## Related

- [[architecture/overview]]
- [[entities/arduino-cli]]
- [[features/flash-workflow]]
