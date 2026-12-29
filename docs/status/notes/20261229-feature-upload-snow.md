# Snow after an upload (2026-12-29)

Branch `feature/upload-snow` · Issue: none (asked for by the lead) · Agent: Claude Code

- A confirmed upload shows "Paper uploaded successfully" and 3 seconds of snow over the new paper's page (D-044).
- With reduced motion there is only the message. Failed uploads show neither.

**Gotchas**
- The snow is in the Layout, not on the Upload page, because the app opens the paper right away.
- Try it without an upload: `/ui`, button "Upload success".
