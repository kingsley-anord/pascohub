# Dark mode, a new Home and rounder shapes (2026-12-29)

Branch `feature/dark-mode-and-home` · Issue: none (asked for by the lead) · Agent: Claude Code

- Dark mode follows the device on every page, with the status bar (D-032). All values are in `client/tailwind.config.js`.
- New Home: headline, search box, school shortcuts, the newest paper, then two columns. `/search` lists every school.
- Phones: the name is in the middle of the top bar, with a profile circle on the right. Corners are larger everywhere.

**Gotchas**
- Blue text is `text-brand`, not `text-primary` (that is for filled buttons and is too dark on a dark page).
- Boxes are `bg-card`, not `bg-white`. Don't use `dark:` classes: the tokens change by themselves.
- Scripts that need a real colour value import `palette` from the Tailwind config. `theme.colors` are CSS variables.
- Corner names changed: there is no `rounded-2xl` or `rounded-3xl` any more. See `docs/DESIGN.md`.
