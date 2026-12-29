# Welcome screen for guests (2026-12-29)

Branch `feature/welcome-screen` · Issue: none (asked for by the lead) · Agent: Claude Code

- S-10 shows at `/` for guests: log in, create an account, or browse without signing in (FR-AUTH-08, D-030).
- `useShowWelcome` decides. `StartPage` picks the screen and `Layout` hides the navigation.
- New shared `PasswordInput` (show/hide). The Log in page and this screen share `useLogInForm`.

**Gotchas**
- `logOut` now needs `navigate` and always opens `/`. It signs out first and moves last, or `/upload` would send the
  person to log in. React Router ignores its own `flushSync` option when a page's code still has to load.
- In browser tests, a new guest at `/` lands on the welcome screen: click "Browse without signing in" first.
