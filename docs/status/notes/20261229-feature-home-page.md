# The Home page (2026-12-29)

Branch `feature/home-page` · Issue: none found · Agent: Claude Code

- F-05: the app name, one line on what it does, the school picker, and links to Upload and the Leaderboard.
- Picking a school opens `/search?school=<slug>`. That page is still a placeholder until F-07.
- Guests see "Log in to upload"; signed-in people see "Upload a paper".
- Loading, empty and error states, with the links always shown.

**Gotchas**
- Component tests need no extra package: render with `react-dom/server` and mock the hooks (`HomePage.test.js`).
  Test files end in `.test.js`, so use `createElement` instead of JSX.
