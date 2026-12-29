# One Upload link, in the navigation (2026-12-29)

Branch `fix/duplicate-upload-buttons` · Issue: none (asked for by the lead) · Agent: Claude Code

- Removed the upload buttons from the empty states on Home, Search, Profile and Leaderboard, with shorter texts.
- The Upload tab and the top bar link stay. So do Try again, "Any year and semester" and the other useful buttons.

**Gotchas**
- Don't add upload links inside pages. The tests for these four pages check for them.
