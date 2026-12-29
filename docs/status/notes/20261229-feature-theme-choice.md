# Light or dark, your choice (2026-12-29)

Branch `feature/theme-choice` · Issue: none (asked for by the lead) · Agent: Claude Code

- The account menu has Theme: Light, Dark, Same as device (the default), for guests too (D-045).
- The choice is kept on the device (`pascohub_theme` in `localStorage`). No server or database change.

**Gotchas**
- `lib/applyTheme.js` is also copied into the page as a script, so it can't use anything from outside its function.
- In CSS use `@variant dark`, not `prefers-color-scheme`.
- The installed app's opening screen comes from the manifest, which has one colour. It stays light for everyone, as before.
- A strict Content-Security-Policy, if we add one, must allow the script in the page.
