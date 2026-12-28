<!--
Task template. Most tasks fit in a GitHub issue made from .github/ISSUE_TEMPLATE/task.md.
For a bigger task, copy this file to docs/tasks/<area>-<short-name>.md, fill it in, delete these comments,
and link it from the issue. The issue and this file must agree.
-->

# <Task title>

**Task ID:** <B-07, F-08, DS-03 or CT-01>
**Issue:** #<N>
**Target branch:** `develop`
**Branch to create:** `feature/<area>-<short-description>`
**Assigned to:** <nickname> · **Reviewer:** the lead
**Depends on:** <task IDs, or "nothing">

## Why

<One paragraph: the problem, who has it, what changes for them.>

## What to build

1. <Behaviour, screen by screen or endpoint by endpoint, in plain words.>
2. <...>

Requirements: <FR IDs from docs/02-requirements.md>. Screens: <S- IDs from docs/05-frontend.md>.

## Scope: the paths you may change

Anything else needs a one-line reason in the PR, or a question in the issue first if it is more than a
small touch. Shared files go through their owner (docs/PROJECT_STRUCTURE.md).

```scope
server/src/features/<name>/
client/src/features/<name>/
```

## Out of bounds

<What this task must not change, even if it looks related.>

## Done when

- [ ] <Observable behaviour 1>
- [ ] <Who can and can't do it, checked on the server>
- [ ] <Screens: loading, empty, error; 360 px and laptop>
- [ ] Checks pass; PR template filled in, with deploy steps
- [ ] Status note added in docs/status/notes/

## Questions and answers

<Filled in as they come up in the issue, so the next person reads the answer here.>
