# Reports, delete, profiles and leaderboard (2026-12-29)

Branch `feature/reports-profiles` · Issue #None (the lead approved B-10 to B-12 as one PR) · Agent: Claude Code

- `POST /papers/:id/report`: the 3rd report hides the paper and takes its stars off.
- `DELETE /papers/:id`: the uploader or an admin; the Cloudinary files and the stars go too.
- `GET /users/:nickname` and `GET /leaderboard` work. Every endpoint in the contract now exists.
- New migration `20261229120000_add_report_note`: run `npx prisma migrate dev`, then `npm run build`.
- Q-006 and Q-008 are closed (D-027, D-028). `scripts/live-check.mjs` covers all of this.

**Gotchas**
- If Cloudinary fails, the paper is kept and the person can press delete again.
- A new admin must log in again: the role is read from the login token.
- A restored paper can lose its stars twice (C-023).
