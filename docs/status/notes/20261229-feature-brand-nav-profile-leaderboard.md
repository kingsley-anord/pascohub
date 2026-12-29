# Logo, phone navigation, Profile and Leaderboard (2026-12-29)

Branch `feature/brand-nav-profile-leaderboard` · Issues #9, #3 · Agent: Claude Code

- The logo (DS-02): `icon.svg`, `logo.svg`, new app icons and a `favicon.ico`. The header shows the icon and name.
- Phones have a bottom bar (`BottomNav`): Home, Search, Upload, Leaders, Profile. Larger screens keep the top bar.
- F-10: the profile page, with Share PascoHub and Log out on your own. `/profile` opens your own page; guests log in first.
- F-11: the leaderboard, top 50, with your own row marked.
- No screen is a placeholder any more.

**Gotchas**
- The shared link is the live address, written in `features/profile/shareApp.js`. Change it there if the site moves.
- The page now reaches the edges of an iPhone's screen (`viewport-fit=cover`). Anything new that is fixed to an
  edge needs `env(safe-area-inset-*)`. The `page-width` class already handles the sides.
- `logo.svg` has dark text, so it is for light backgrounds only.
