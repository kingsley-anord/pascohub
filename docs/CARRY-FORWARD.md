# Carry-forward

Ideas and requests that are out of scope now but must not be forgotten. Each row says where it would land.
Decisions live in [DECISIONS.md](DECISIONS.md) and questions in [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md);
this file only makes sure nothing is lost.

**How to use it:**
- **Add a row** when someone asks for something that is out of scope, or a review finds something for
  later. Use the next number and today's date, and set the status to `Open`.
- **Change the status**, never the item. Write the details in Notes.
- **Rows are never deleted.**

| Status | Meaning | Notes must say |
| --- | --- | --- |
| `Open` | Not started, not decided | Anything useful for later |
| `Applied` | A doc or a task now covers it | Which doc section or issue |
| `Done` | Built and merged | The PR number |
| `Dropped` | Decided not to do it | The decision ID |

| ID | Added | Item | Lands in | Status | Notes |
| --- | --- | --- | --- | --- | --- |
| C-001 | 2026-12-28 | Pay uploaders for stars | After the 2-week build | Open | Money. Needs a payment provider, payout rules and anti-fraud checks first. |
| C-002 | 2026-12-28 | Paid downloads | After the 2-week build | Open | Money. Conflicts with free sharing; decide the model first. |
| C-003 | 2026-12-28 | Maintenance fees | After the 2-week build | Open | Money. Who pays, and for what. |
| C-004 | 2026-12-28 | Downvotes | After the 2-week build | Open | Changes the stars arithmetic. |
| C-005 | 2026-12-28 | Guest views counting toward stars | After the 2-week build | Open | Needs a way to stop one guest counting many times. |
| C-006 | 2026-12-28 | Fuzzy search that forgives typos | After the 2-week build | Open | The school picker uses exact rules for now ([05-frontend.md](05-frontend.md#school-search-ranking)). |
| C-007 | 2026-12-28 | OCR: search inside the text of a paper | After the 2-week build | Open | |
| C-008 | 2026-12-28 | PDF compression | After the 2-week build | Open | PDFs are capped at 10 MB and stored as they are. |
| C-009 | 2026-12-28 | Comments or solution threads on a paper | After the 2-week build | Open | Needs moderation first. |
| C-010 | 2026-12-28 | Badges | After the 2-week build | Open | |
| C-011 | 2026-12-28 | Moderator roles | After the 2-week build | Open | Admins use Prisma Studio for now. |
| C-012 | 2026-12-28 | Email verification | After the 2-week build | Open | Needs an email sending service. |
| C-013 | 2026-12-28 | Password reset | After the 2-week build | Open | Needs email verification first (C-012). |
| C-014 | 2026-12-28 | Social login (Google and others) | After the 2-week build | Open | |
| C-015 | 2026-12-28 | Mobile app | After the 2-week build | Open | The web app works on phones first. |
| C-016 | 2026-12-28 | Offline mode | After the 2-week build | Open | |
| C-017 | 2026-12-28 | Senior high schools | After the 2-week build | Open | Needs a school list like the GTEC one. |
| C-018 | 2026-12-28 | Keep the login token in a secure cookie instead of `localStorage` | After the demo | Open | From [Q-012](OPEN-QUESTIONS.md). |
| C-019 | 2026-12-28 | A small admin screen for hidden papers and reports | After the 2-week build | Open | Prisma Studio for now ([D-017](DECISIONS.md)). |
| C-020 | 2026-12-28 | Give a restored paper its stars back | After the 2-week build | Open | Restoring in Prisma Studio leaves the stars off ([D-017](DECISIONS.md)). Needs a restore script or the admin screen (C-019). |
| C-021 | 2026-12-28 | Leaderboard per school | After the 2-week build | Open | Dropped from the 2-week build ([D-018](DECISIONS.md)): users have no school. Needs a school on each user, or ranking by the stars each school's papers earned. |
| C-022 | 2026-12-28 | Server check that the uploader confirmed they may share the paper | After the 2-week build | Open | The browser checks the tick box for now (FR-UPL-12, [D-023](DECISIONS.md)). Needs a new field in `POST /papers` in the data contract, and possibly a saved record of the confirmation. |
| C-023 | 2026-12-29 | Stop a restored paper from losing its stars twice | After the 2-week build | Open | A restored paper keeps its old `viewCount` and `voteCount`, but its stars are already off ([D-017](DECISIONS.md)). Hiding it again, or deleting it, takes them off a second time, so the uploader can go below 0 stars. Fits with C-020: if restoring gives the stars back, this goes away. |
| C-024 | 2027-01-01 | Log out other devices when the password changes | After the 2-week build | Open | They stay logged in until their login expires, `JWT_EXPIRES_IN` ([D-050](DECISIONS.md)). Needs a database change, for example the time of the last password change on each user, checked against the token. |
