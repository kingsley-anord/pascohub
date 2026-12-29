# A calmer Home (2026-12-29)

Branch `feature/calm-home` · Issue: none (asked for by the lead) · Agent: Claude Code

- Home has a navy top with a greeting, the school picker over its edge, five one-tap schools and shorter paper cards.
- Softer page and card colours for the whole app, in `client/tailwind.config.js` (D-031, contrast in `docs/DESIGN.md`).
- `PaperCard`'s `showSchool` is now `isBrief`. `PaperStack` (the picture on wide screens) is gone.

**Gotchas**
- `Layout` hides the header on Home on phones, and draws the navy strip behind the notch above any notices.
- The one-tap schools use slugs. If a school's name changes in the seed, a server test fails.
- Use `bg-card` for boxes, not `bg-white`.
