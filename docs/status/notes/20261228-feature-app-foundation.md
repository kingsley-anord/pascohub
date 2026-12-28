# App foundation (2026-12-28)

Branch `feature/app-foundation` · Issue #None (the lead approved F-01, DS-03 to DS-05, F-02 to F-04 as one PR) · Agent: Claude Code

- The client app runs: Vite, React, Tailwind 4, React Router, ESLint and Vitest (`npm test`).
- Colours, text sizes and Inter are set in `client/tailwind.config.js` and recorded in DESIGN.md.
- Shared components are at `/ui` and in COMPONENTS.md. Use them; never make duplicates.
- Every feature has an `api.js` and a `mock.js` that follow the data contract.
- Every later screen (F-05 to F-11) has a route and a placeholder page in its own feature folder.
- The school picker and course autocomplete are ready.
- Upload (F-09) must have the "I'm allowed to share this paper" tick box: FR-UPL-12.

**Gotchas**
- Tailwind's own colours are switched off: `bg-blue-500` does nothing. Use `bg-primary` and the rest.
- `RequireAuth`, `GuestOnly` and `AuthRoot` let everyone through until F-06 fills them in.
- Mocks have 12 real schools; the full list of 318 comes with B-03.
- On mocks, any password of 8 characters or more logs in; a page reload resets all mock data.
