---
type: meta
title: "Dashboard"
created: 2026-04-17
updated: 2026-04-17
tags: [meta, dashboard]
status: developing
---

# Wiki Dashboard

## Recent Activity
```dataview
TABLE type, status, updated FROM "wiki" SORT updated DESC LIMIT 15
```

## Seed Pages (Need Development)
```dataview
LIST FROM "wiki" WHERE status = "seed" SORT updated ASC
```

## Entities Missing Sources
```dataview
LIST FROM "wiki/entities" WHERE !sources OR length(sources) = 0
```

## Pages with Gaps
```dataview
LIST FROM "wiki" WHERE contains(file.content, "[!gap]") SORT updated ASC
```

## Open Questions
```dataview
LIST FROM "wiki/questions" WHERE answer_quality = "draft" SORT created DESC
```
