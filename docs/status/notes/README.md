# Status notes

Every work branch adds **one new file** here instead of editing [docs/STATUS.md](../../STATUS.md). New
files never clash, so branches can merge in any order. After a merge, the lead folds the important lines
into STATUS.md.

**File name:** `<yyyymmdd>-<branch-name-with-dashes>.md`, for example
`20260112-feature-upload-image-processing.md`.

**What goes in it:**

```markdown
# <What changed, in a few words> (<date>)

Branch `<branch>` · Issue #<N> · Agent: <name or "None">

- What changed, in plain words, one line each.
- Anything the next person must know (a new setting, a new migration, a known limit).

**Gotchas**
- Things that surprised you and would surprise the next person.
```

Keep it under 20 lines. Long investigations go in the PR description, not here.
