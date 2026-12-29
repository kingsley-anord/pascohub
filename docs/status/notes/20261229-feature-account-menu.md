# Three dots open a More menu (2026-12-29)

Branch `feature/account-menu` · Issue: none (asked for by the lead) · Agent: Claude Code

- Three dots at the top right open About, Install app and Share app, the same for everyone (`MoreMenu`). They replace
  `ProfileCircle` on phones.
- One way to each place: the account link (wide screens) and Profile in the bottom bar (phones) open your profile or log
  in. Log out is only on your own profile, so the header's Log out button is gone.
- New About page (S-12, `/about`), with no names or contact details of the team.
- Install app uses the browser's own question, or shows steps for Android Chrome and iPhone Safari.

**Gotchas**
- `watchInstall()` must run before the app is drawn, or Chrome's install offer can be missed.
- New storage key `pascohub_installed`: it hides Install app in a normal tab once the app is installed. Safari can't tell
  a tab that, so there the row stays.
