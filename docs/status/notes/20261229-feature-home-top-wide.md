# Home looks the same on computers as on phones (2026-12-29)

Branch `feature/home-top-wide` · Issue: none (asked for by the lead) · Agent: Claude Code

- The navy top with the greeting and the search box over its edge is now on tablets and computers too (D-039).
- The headline "Find your past papers" is gone. Phones look the same as before.

**Gotchas**
- From 768 px the header has the logo and the account menu, and `HomeTop` hides its own. Both use the `bar` colour, so
  they look like one: change them together.
