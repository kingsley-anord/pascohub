# School badges and two semesters (2026-12-29)

Branch `feature/school-badges` · Issue: none (asked for by the lead) · Agent: Claude Code

- Upload and the search filter offer only the 1st and 2nd semester, and the API refuses the 3rd for new papers (D-040).
- Every list of schools has round badges: the logo if there is one, or else the short name or initials (D-041).
- To add a logo, see `client/public/school-logos/README.md`. There are none yet.

**Gotchas**
- `SEMESTER_OPTIONS` is what people can pick; `SEMESTER_LABELS` also names the 3rd, for older papers.
- `vite.config.js` reads the logo files once, so restart the dev server after adding one.
- D-039 and TC-47 are in the pull request for Home on wide screens (#38).
