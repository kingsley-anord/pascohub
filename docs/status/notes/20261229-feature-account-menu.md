# The profile circle opens a menu (2026-12-29)

Branch `feature/account-menu` · Issue: none (asked for by the lead) · Agent: Claude Code

- The circle at the top right opens a menu on every screen size: My profile or Log in, About, Install app, Share app,
  Log out. `AccountMenu` replaces `ProfileCircle` and `AccountLink`.
- New About page (S-12, `/about`), with no names or contact details of the team.
- Install app uses the browser's own question, or shows steps for Android Chrome and iPhone Safari.

**Gotchas**
- `watchInstall()` must run before the app is drawn, or Chrome's install offer can be missed.
- New storage key `pascohub_installed`: it hides Install app in a normal tab once the app is installed. Safari can't tell
  a tab that, so there the row stays.
