# A person icon opens the account menu (2026-12-29)

Branch `feature/person-icon-menu` · Issue: none (asked for by the lead) · Agent: Claude Code

- A person icon in a circle replaces the three dots at the top right, the same for guests and signed-in people.
- Its menu: your nickname and My profile, or Log in; then About, Install app, Share app and Log out.
- `AccountMenu` replaces `MoreMenu`. The account link in the wide header (`AccountLink`) is gone: the menu has the same
  links.

**Gotchas**
- The lead chose this knowing that Profile, Log in and Log out can then be reached in two ways. Don't "fix" it.
