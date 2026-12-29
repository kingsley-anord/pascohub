# Polish: PDF pages, headings, titles, podium (2026-12-29)

Branch `feature/polish` · Issue: none (asked for by the lead) · Agent: Claude Code

- PDFs show their first page in lists and on Home, new and old ones, or else the PDF box (D-049). No migration.
- On phones, Search, Upload and Leaderboard have no second heading. Course titles in capitals show in title case.
- The leaderboard has a podium, and people with the same stars share a rank.

**Gotchas**
- Not tried on a real Cloudinary account yet: `server/scripts/live-check.mjs` checks it (SETUP.md step 5).
- `showCourseTitle` is only for showing. It can't know every acronym; add missing ones to its list.
