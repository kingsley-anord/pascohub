# Decisions

One place for every decision, so nothing important lives only in a chat. The lead adds rows; anyone can
propose one in a PR. A decision is changed by a new row that replaces the old one (say which), never by
editing the old row.

**Status:** `Agreed` (from the brief or decided by the lead) or `Proposed` (needs the lead's OK).

| ID | Date | Decision | Why | Status |
| --- | --- | --- | --- | --- |
| D-001 | 2026-12-28 | Stack: React, Vite, JavaScript (no TypeScript), Tailwind CSS, React Router; Node.js and Express; Prisma; PostgreSQL on Neon; Cloudinary; multer, sharp and file-type; bcrypt and JWT; helmet, cors, express-rate-limit. | Free, well documented, fits 2 weeks. | Agreed |
| D-002 | 2026-12-28 | One repo with two apps, `client/` and `server/`, each with its own `package.json`. | Frontend and backend deploy to different hosts. | Agreed |
| D-003 | 2026-12-28 | The frontend builds on mock data that follows the data contract; it switches to the API with `VITE_USE_MOCKS=false` on days 8 to 10. | Nobody waits on anybody. | Agreed |
| D-004 | 2026-12-28 | Prisma owns the schema and migrations; Prisma Studio is the admin screen. Only the schema owner edits `schema.prisma` and creates migrations. | No admin screen to build; one person avoids migration clashes. | Agreed |
| D-005 | 2026-12-28 | Files go to Cloudinary; the database keeps only URLs and storage keys; nothing is saved on the server disk. | Render's free disk is wiped on every deploy. | Agreed |
| D-006 | 2026-12-28 | Auth with bcrypt-hashed passwords and a JWT sent as a Bearer token. | Simple to build and test. | Agreed |
| D-007 | 2026-12-28 | Stars: a view counts once per signed-in viewer per paper per day; guests' and the uploader's own views never count; an upvote is worth 5; uploading earns nothing; hiding a paper takes its stars off. | Rewards useful papers, not spam. | Agreed |
| D-008 | 2026-12-28 | The school list (318 rows) loads once and is filtered in the browser; the school field is pick-from-list only. | Fast, and no messy free-text school names. | Agreed |
| D-009 | 2026-12-28 | Free hosting: Vercel or Netlify (frontend), Render (API), Neon (database), Cloudinary (files). | No cost for a class project. | Agreed |
| D-010 | 2026-12-28 | Product name: PascoHub ([Q-001](OPEN-QUESTIONS.md) closed). | Selected by the lead. | Agreed |
| D-011 | 2026-12-28 | The server uses ES modules (`"type": "module"`). | `file-type` is published as ES modules only. | Proposed |
| D-012 | 2026-12-28 | Git: `develop` is the default branch; squash merge only into `develop`; head branches deleted on merge; the lead releases by fast-forwarding `main` to `develop` ([DEPLOYMENT.md](DEPLOYMENT.md#release-steps)), never by a squash PR into `main`. | A squash into `main` would make `main` and `develop` drift apart. | Agreed |
| D-013 | 2026-12-28 | Schools are seeded from the supplied GTEC list using only the name and category; short names come from a trailing "(ABC)" or `school-aliases.json`; `region` stays empty. | The list is there to fill the school pickers; it has no short names or regions. | Agreed |
| D-014 | 2026-12-28 | If time runs short, cut in this order: leaderboard school filter, reporting, leaderboard. Upload, search, view and stars on the profile always stay. | The core loop must work on demo day. | Agreed |
| D-015 | 2026-12-28 | A counted view is worth 1 star to the uploader (closes [Q-002](OPEN-QUESTIONS.md)). | With 5 per upvote, an upvote counts for more than a look. | Agreed |
| D-016 | 2026-12-28 | Uploaders cannot upvote their own paper: the button is hidden and the server answers `OWN_PAPER` (closes the voting part of [Q-003](OPEN-QUESTIONS.md)). | Stops people farming their own stars. | Agreed |
| D-017 | 2026-12-28 | An admin restores a hidden paper in Prisma Studio by setting `status` to `ACTIVE` and `reportCount` to 0. Its stars are not given back; accepted for now ([C-020](CARRY-FORWARD.md)). Closes [Q-004](OPEN-QUESTIONS.md). | No restore script to build in 2 weeks. `reportCount` goes to 0 so the next report doesn't hide it again. | Agreed |
| D-018 | 2026-12-28 | The leaderboard school filter is dropped ([C-021](CARRY-FORWARD.md)); there is one leaderboard for everyone. This replaces D-014's cut order: if time runs short, cut reporting, then the leaderboard. Closes [Q-005](OPEN-QUESTIONS.md). | Users have no school, so a school filter has nothing simple to rank. | Agreed |
| D-019 | 2026-12-28 | Uploaders cannot report their own paper: the button is hidden and the server answers `OWN_PAPER` (closes the reporting part of [Q-003](OPEN-QUESTIONS.md)). | Reporting is for other people's papers; an uploader can delete their own instead. | Agreed |
| D-020 | 2026-12-28 | F-13 makes PascoHub installable as a PWA (manifest, icons, full-screen display, and app-shell caching with `vite-plugin-pwa`) and tests Android and iPhone. Full offline mode remains carry-forward C-016. | An installable shell is in scope; full offline operation is not. | Agreed |
| D-021 | 2026-12-28 | Tailwind CSS version 4, with the tokens in `client/tailwind.config.js`, loaded from `client/src/index.css` with `@config`. Closes [Q-009](OPEN-QUESTIONS.md). | One source of truth for design values, shared with shadcn/ui. | Agreed |
| D-022 | 2026-12-28 | Client packages: shadcn/ui components (JavaScript, copied in) on `radix-ui`, `lucide-react`, `react-hook-form` with `zod`, `sonner`, `@fontsource-variable/inter`; Vitest for tests. | Accessible, common pieces built once, so every screen looks and behaves the same. | Agreed |
| D-023 | 2026-12-28 | Uploaders must tick a box confirming they are allowed to share the paper (FR-UPL-12). The browser checks it for now; the server check is [C-022](CARRY-FORWARD.md). | Reminds people about permission without changing the frozen data contract. | Agreed |
| D-024 | 2026-12-28 | Nicknames are 3 to 20 characters: letters, digits and underscores, saved lowercase, so `Kofi` and `kofi` are the same. `admin`, `api`, `support` and `moderator` are blocked. Closes [Q-007](OPEN-QUESTIONS.md). | Simple to type and to read, and nobody can pose as the team. | Agreed |
| D-025 | 2026-12-28 | Prisma is pinned to exactly 7.10.1 (`prisma`, `@prisma/client`, `@prisma/adapter-pg`), with the `prisma-client-js` generator. Closes [Q-011](OPEN-QUESTIONS.md). | Prisma 8 is a rewrite whose first stable release was on 2026-12-22; version 7 is still supported and is what our docs and Neon's guide describe. The newer generator only writes TypeScript. | Agreed |
| D-026 | 2026-12-28 | Passwords are at most 72 bytes. | bcrypt ignores everything after that, so a longer one would be weaker than it looks. | Agreed |
| D-027 | 2026-12-29 | Deleting a paper takes its stars off the uploader, the same way as hiding, whether the uploader or an admin deletes it. A hidden paper's stars are already off, so they are not taken again. Closes [Q-006](OPEN-QUESTIONS.md). | Otherwise stars stay after the paper is gone. | Agreed |
| D-028 | 2026-12-29 | Report reasons are a fixed list stored as a code (`WRONG_DETAILS`, `UNREADABLE`, `NOT_A_PAST_QUESTION`, `PERSONAL_DATA`, `OFFENSIVE`, `OTHER`), plus an optional note of up to 200 characters in a new `Report.note` column. Closes [Q-008](OPEN-QUESTIONS.md). | A list is easier to act on and harder to abuse. | Agreed |
| D-029 | 2026-12-29 | `GET /papers` works without a `school` and then covers every school. Home shows the 6 newest papers in place of its Upload and Leaderboard cards. | Home is useful before a school is picked, and the cards repeated the navigation. | Agreed |
| D-030 | 2026-12-29 | Guests who open `/` see a welcome screen (S-10) first. "Browse without signing in" is remembered on the device, and logging out clears it. | It invites people to join, and nobody needs an account to look around. | Agreed |
| D-031 | 2026-12-29 | Home has its own navy top section in place of the phone header, one-tap buttons for five schools and shorter cards. The page and card colours are softer everywhere, not only on Home. | A calmer first page, and no jump in brightness between pages. | Agreed |
