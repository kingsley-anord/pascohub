# A person icon opens the account menu (2026-12-29)

Branch `feature/person-icon-menu` · Issue: none (asked for by the lead) · Agent: Claude Code

- A person icon in a circle replaces the three dots at the top right, the same for guests and signed-in people.
- Its menu: your nickname and My profile, or Log in; then About, Install app, Share app and Log out.
- `AccountMenu` replaces `MoreMenu`. The account link in the wide header (`AccountLink`) is gone: the menu has the same
  links.
- The phone's bottom bar has Home, Search, Upload and Leaders. Profile is gone from it: My profile is in the menu.

**Gotchas**
- `/profile` has no link in the app any more, but it must keep working for old links and bookmarks.
- Log out is in the menu and on your own profile page. The lead chose this. Don't "fix" it.
