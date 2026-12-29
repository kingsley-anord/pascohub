# Glass bottom bar on phones (2026-12-29)

Branch `feature/glass-bottom-nav` · Issue: none (asked for by the lead) · Agent: Claude Code

- The phone bar floats, and the page shows through it, blurred. Same five tabs and links. The top bar is unchanged.
- New classes in `client/src/index.css`: `glass` (the look) and `floating-bar` (the place).

**Gotchas**
- Only `gray-800` or darker, or `primary-dark`, may be used for text on `glass`. `primary` is too light over dark content.
- Don't write "not (prefers-reduced-transparency)" in CSS: browsers that don't know the setting would lose the glass.
