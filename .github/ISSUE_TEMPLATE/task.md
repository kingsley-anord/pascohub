---
name: Task
about: One piece of work for one person (the lead writes these)
title: "<area>: <what to build>"
labels: task
assignees: ""
---

**Task ID:** <!-- e.g. B-05 or F-07, from docs/06-backend-plan.md or docs/05-frontend.md -->
**Target branch:** `develop`
**Branch to create:** `feature/<area>-<short-description>`
**Owner role:** <!-- lead, schema owner, backend, frontend, design, content -->
**Depends on:** <!-- task IDs or #issues, or "nothing" -->
**Requirements:** <!-- FR IDs from docs/02-requirements.md and screen IDs from docs/05-frontend.md -->

## What
<!-- Short. The docs linked above have the detail. -->

## Scope: the paths you may change
```scope
<paths, one per line, e.g. server/src/features/auth/>
```

## Out of bounds
<!-- What must not change, even if it looks related. -->

## Done when
- [ ] <!-- observable behaviour -->
- [ ] Loading, empty and error states (screens), or the error shape on every failure (API)
- [ ] Checks pass and the PR template is filled in

---
Before you start: [CONTRIBUTING.md](../blob/develop/CONTRIBUTING.md) and [docs/SETUP.md](../blob/develop/docs/SETUP.md).
Ask questions here, in this issue, before building on a guess.
