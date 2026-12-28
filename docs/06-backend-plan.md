# 06 Backend plan

The API and database work, cut into PR-sized tasks. One row is one issue, one branch and one PR. Shapes
and error codes: [04-data-contract.md](04-data-contract.md). Rules: [02-requirements.md](02-requirements.md).
The code layout: [ARCHITECTURE.md](../ARCHITECTURE.md).

Backend people test their endpoints with Thunder Client (a VS Code extension) or Postman until the
frontend switches to the real API on days 8 to 10.

## Tasks

| ID | Task | Covers | Owner role | Depends on | Target day |
| --- | --- | --- | --- | --- | --- |
| B-01 | Create the server: Express with ES modules, `config/env.js`, helmet, cors (`CLIENT_ORIGIN`), JSON body limit, `trust proxy`, `AppError` and the error handler, `GET /api/health`, empty `routes/index.js`, ESLint. Scripts: `dev`, `start`, `lint`, `build` (`prisma generate`) | FR-SYS-01, FR-SYS-03 | lead | nothing | 1 |
| B-02 | Prisma: pin the version ([Q-011](OPEN-QUESTIONS.md)), `schema.prisma` from the contract, Neon pooled and direct URLs, first migration, `lib/prisma.js` | contract | schema owner | B-01 | 2 |
| B-03 | Seed the schools: convert the GTEC list to `prisma/data/schools.json`, write `prisma/seed.js` (acronyms, aliases file, slugs, `createMany`) | FR-SCH-01 to FR-SCH-04 | schema owner | B-02 | 2 |
| B-04 | Schools API: `GET /schools`, `GET /schools/:slug/courses?q=` | FR-SCH-05, FR-CRS-04 | backend | B-03 | 3 |
| B-05 | Auth: sign up, log in (email or nickname), `GET /auth/me`, bcrypt, JWT, `requireAuth`, the auth rate limit | FR-AUTH-01 to FR-AUTH-07 | backend | B-02 | 4 |
| B-06 | Upload middleware: multer memory storage, limits, `file-type` check, HEIC message, sharp (rotate, 1600 px WebP q75, 400 px thumbnail), `lib/cloudinary.js` | FR-UPL-03 to FR-UPL-08 | backend | B-01 | 4 |
| B-07 | Create a paper: `POST /papers`, course code normalising and find-or-create, one transaction, delete uploaded files on failure, 20 a day limit | FR-UPL-01, FR-UPL-02, FR-UPL-09 to FR-UPL-11, FR-CRS-01 to FR-CRS-05 | backend | B-04, B-05, B-06 | 5 |
| B-08 | Search and paper page: `GET /papers` (filters, sort, 20 per page, active only), `GET /papers/:id` (hidden rule, `viewer` block) | FR-SRCH-01 to FR-SRCH-04, FR-PAP-01, FR-PAP-03 | backend | B-07 | 6 |
| B-09 | Stars: `POST /papers/:id/view` (once a day, own and guest views never count), `POST /papers/:id/vote` (toggle, 5 stars), all in transactions | FR-STAR-01 to FR-STAR-07 | backend | B-08 | 6 |
| B-10 | Reports: `POST /papers/:id/report`, hide on the 3rd report and take the stars off | FR-REP-01, FR-REP-02, FR-REP-04, FR-STAR-06 | backend | B-09, [Q-008](OPEN-QUESTIONS.md) | 7 |
| B-11 | Delete a paper: `DELETE /papers/:id` (owner or admin), Cloudinary files removed, stars rule | FR-PAP-04 | backend | B-07, [Q-006](OPEN-QUESTIONS.md) | 7 |
| B-12 | Profiles and leaderboard: `GET /users/:nickname`, `GET /leaderboard` | FR-PROF-01, FR-LDR-01 | backend | B-09 | 7 |
| B-13 | First deploy: production Neon database, Render web service, production Cloudinary folder, `migrate deploy` and seed, then the frontend on Vercel or Netlify ([DEPLOYMENT.md](DEPLOYMENT.md)) | release | lead and schema owner | B-05, B-07, B-08 | 8 |

Split the two backend people so they rarely touch the same feature folder, for example:

| Backend person 1 | Backend person 2 |
| --- | --- |
| B-04 schools, B-05 auth, B-08 search, B-09 stars, B-12 profiles and leaderboard | B-06 upload middleware, B-07 create paper, B-10 reports, B-11 delete |

## Notes per task

**B-01.** Mount every feature under `/api` in `routes/index.js`; that file and `app.js` are the lead's. Other
people ask for their one line in their issue. The server must stop at start with a clear message if a setting
in `.env.example` is missing. The four Cloudinary settings become required in B-06.

**B-02.** Copy the schema from the contract as it is. Add `@@index` rows only with the lead's OK. After
this merges, everyone with a database runs `npx prisma migrate dev`.

**B-03.** Converting the list: [SETUP.md](SETUP.md#converting-the-school-list). Check after seeding: 318
schools, and the searches in [05-frontend.md](05-frontend.md#school-search-ranking) find the right school.

**B-05.** Store emails lowercase. Same error (`INVALID_CREDENTIALS`) whether the account or the password is
wrong. Never return `passwordHash`; return `email` only in `OwnAccount`.

**B-06.** Add the four Cloudinary settings to `src/config/env.js`. Use `fileTypeFromBuffer` from `file-type` on each buffer. HEIC files are detected as
`image/heic` or `image/heif`: reject them with `HEIC_NOT_SUPPORTED` and a message such as "iPhone photos
(HEIC) can't be used yet. Set the camera to Most Compatible, or take a screenshot of the photo." Never call
`.withMetadata()`.

**B-07.** Normalise the code (`toUpperCase()`, remove spaces and dashes) before the find-or-create on
`[schoolId, code]`. Upload files first, then write the database in one transaction; if the transaction fails,
delete the uploaded files.

**B-09.** View: in one transaction, try to create the `PaperView` row for today (UTC); if it already exists
(Prisma error `P2002`), return `counted: false` and change nothing. Otherwise increment the paper's
`viewCount` and the uploader's `stars`. Vote: in one transaction, create or delete the `Vote` row and move
`voteCount` and `stars` by 1 and 5.

**B-10.** Count distinct reporters with `reportCount`. When it reaches 3 on an active paper: set `HIDDEN`
and take the paper's stars off the uploader in the same transaction. Restoring is done by an admin in
Prisma Studio, with no stars given back ([D-017](DECISIONS.md)): nothing to build.

**B-12.** Rank by `User.stars`, top 50, leaving out users with 0 stars. No school filter
([D-018](DECISIONS.md)).

**B-13.** Release steps and settings: [DEPLOYMENT.md](DEPLOYMENT.md).
