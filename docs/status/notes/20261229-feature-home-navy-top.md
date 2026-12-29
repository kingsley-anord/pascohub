# Navy top on Home again (2026-12-29)

Branch `feature/home-navy-top` · Issue: none (asked for by the lead) · Agent: Claude Code

- On phones, Home has a navy top with the logo, profile circle and greeting. The search box sits over its edge (D-034).
- Everything below it, wide screens and all other pages are as they were.
- New colour `bar-end`: the lower end of the gradient.

**Gotchas**
- The gradient starts from `bar`, the colour of the phone's status bar, so there is no line between them.
- `Layout` hides the header on Home on phones, and draws the strip behind the notch above any notices.
- D-033 is in the open pull request #30.
