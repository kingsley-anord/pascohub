# The tab's name in the phone's top bar (2026-12-29)

Branch `feature/tab-name-in-bar` · Issue: none (asked for by the lead) · Agent: Claude Code

- On phones the top bar shows the open tab's name in the middle, and the logo and PascoBooks on the left (D-047).
- Header and Home's navy top share `components/TopBar.jsx`. The tabs are in `components/tabs.js`.

**Gotchas**
- At 320 px there is no room to spare: a longer tab name, or a larger logo, cuts "PascoBooks" short.
