---
type: meta
title: "Lint Report 2026-04-17"
created: 2026-04-17
updated: 2026-04-17
tags: [meta, lint]
status: developing
---

# Lint Report: 2026-04-17

## Summary
- Pages scanned: 21
- Issues found: 14
- Auto-fixed: 13
- Needs review: 1

---

## Fixed

| Issue | Fix applied |
|-------|-------------|
| `wiki/overview.md` orphan | Added link in `index.md` under new "Overview" section |
| `[[overview]]` ambiguous × 3 | Replaced with `[[blocks/overview]]` in code-generation, toolbox, custom-blocks |
| `[[overview]]`, `[[code-generation]]`, `[[custom-blocks]]`, `[[toolbox]]` bare in blocks/overview | Replaced with path-qualified links |
| `dashboard.md` missing `created`, `tags`, `status` | Added to frontmatter |
| `dashboard.md` missing full Dataview queries | Added Recent Activity, Entities Missing Sources, Pages with Gaps, Open Questions |
| `wiki/overview.md` missing Related section | Added with 6 links |
| `wiki/overview.md` component mentions unlinked | Linked BlocklyEditor/CodePanel to `[[architecture/frontend]]` |
| `architecture/frontend.md` missing links to project-management, tutorials | Added to Related |
| `wiki/meta/overview.canvas` missing | Created with 18 nodes + 17 edges |

---

## Convention Decision

**Filenames**: `lowercase-with-dashes` (e.g. `flash-workflow.md`). Adopted 2026-04-17. All future pages must follow this convention.

---

## Next Lint

Run after 10–15 more ingests or when `[!gap]` sections are filled in.
