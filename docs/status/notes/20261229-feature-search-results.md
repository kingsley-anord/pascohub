# The Search results page (2026-12-29)

Branch `feature/search-results` · Issue #10 · Agent: Claude Code

- F-07: papers at one school, with course, year and semester filters, Newest or Top, and pages of 20.
- Every filter is in the address, so a search can be shared and Back works. A value the API would refuse is ignored.
- `/search` with no school, or an unknown one, asks for a school.
- "Change school" opens the picker. A new school starts with no filters.

**Gotchas**
- React Router changes the address a moment after `setSearchParams`. A text box that shows a value from the address
  needs its own state while someone types, or fast typing loses letters (`SearchFilters.jsx`).
- Only one Vite dev server runs per folder. To compare mocks and the API, build one and use `vite preview`.
