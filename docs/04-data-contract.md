# 04 Data contract

The one agreement between the frontend and the backend: the database, every API request and response, the
error shape, and the rules for mock data. The frontend's mocks and the backend's API both follow this file
exactly. It is frozen at the end of day 2 ([08-roadmap.md](08-roadmap.md)).

**Changing it:** open a `docs/` PR that changes this file first. The schema owner and the lead approve it,
it merges before any code that needs it, and both sides update their code and mocks.

## Database (Prisma)

Only the schema owner edits `server/prisma/schema.prisma` and creates migrations. The `datasource` uses
`DATABASE_URL` (Neon pooled) for the app and `DIRECT_URL` (Neon direct) for migrations. With Prisma 7
([D-025](DECISIONS.md)) these are set in `server/src/lib/prisma.js` and `server/prisma.config.js`.

```prisma
enum Role { USER ADMIN }
enum PaperStatus { ACTIVE HIDDEN }
enum Semester { FIRST SECOND THIRD }
enum ExamType { MIDSEM END_OF_SEM RESIT OTHER }

model User {
  id           String   @id @default(cuid())
  nickname     String   @unique
  email        String   @unique       // private, never returned by public endpoints
  passwordHash String
  role         Role     @default(USER)
  stars        Int      @default(0)
  createdAt    DateTime @default(now())
  papers       Paper[]
  votes        Vote[]
  reports      Report[]
}

model School {
  id        Int      @id @default(autoincrement())
  name      String   @unique
  shortName String?
  aliases   String[] @default([])   // lowercase
  slug      String   @unique
  category  String?
  region    String?                 // left empty for now: the school list has towns, not regions
  courses   Course[]
}

model Course {
  id       Int     @id @default(autoincrement())
  code     String                    // normalised, e.g. CSC201
  title    String
  schoolId Int
  school   School  @relation(fields: [schoolId], references: [id])
  papers   Paper[]
  @@unique([schoolId, code])
}

model Paper {
  id          String      @id @default(cuid())
  courseId    Int
  course      Course      @relation(fields: [courseId], references: [id])
  uploaderId  String
  uploader    User        @relation(fields: [uploaderId], references: [id])
  year        Int
  semester    Semester
  examType    ExamType    @default(END_OF_SEM)
  level       Int?
  lecturer    String?
  status      PaperStatus @default(ACTIVE)
  viewCount   Int         @default(0)
  voteCount   Int         @default(0)
  reportCount Int         @default(0)
  createdAt   DateTime    @default(now())
  files       PaperFile[]
  votes       Vote[]
  reports     Report[]
  views       PaperView[]
  @@index([courseId, year])
}

model PaperFile {
  id         String @id @default(cuid())
  paperId    String
  paper      Paper  @relation(fields: [paperId], references: [id], onDelete: Cascade)
  url        String
  thumbUrl   String?
  storageKey String            // Cloudinary public_id
  mimeType   String            // image/webp or application/pdf
  sizeBytes  Int
  order      Int
}

model Vote {
  userId    String
  paperId   String
  user      User     @relation(fields: [userId], references: [id])
  paper     Paper    @relation(fields: [paperId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
  @@id([userId, paperId])
}

model PaperView {
  id      String   @id @default(cuid())
  paperId String
  paper   Paper    @relation(fields: [paperId], references: [id], onDelete: Cascade)
  userId  String
  day     DateTime @db.Date      // UTC day (Ghana time)
  @@unique([paperId, userId, day])
}

model Report {
  id        String   @id @default(cuid())
  paperId   String
  userId    String
  reason    String            // a code, see "Report reasons"
  note      String?
  createdAt DateTime @default(now())
  paper     Paper    @relation(fields: [paperId], references: [id], onDelete: Cascade)
  user      User     @relation(fields: [userId], references: [id])
  @@unique([paperId, userId])
}
```

**Stars arithmetic** ([D-015](DECISIONS.md)): a paper's stars are `viewCount x 1 + voteCount x 5`.
Hiding or deleting ([D-027](DECISIONS.md)) an active paper takes exactly that many stars off its uploader,
in the same transaction. Restoring a hidden paper does not give them back ([D-017](DECISIONS.md)).

## Seeding schools

- **Source:** `seed-data/gtec-schools.xlsx` from the handoff package (not committed), sheet
  "All Institutions", 318 rows. Only two columns are used: **Institution Name** becomes `name`, **Category**
  becomes `category`. The other columns (location, status, dates, source) are ignored.
- **Converted once** by the schema owner into `server/prisma/data/schools.json`
  ([SETUP.md](SETUP.md#converting-the-school-list), task B-03):
  ```json
  [
    { "name": "Kwame Nkrumah University of Science and Technology", "shortName": null, "category": "Traditional University" }
  ]
  ```
- **shortName:** the text of a trailing `(ABC)` in the name if there is one, else the `shortName` from
  `school-aliases.json`, else `null`.
- **Aliases**, all lowercase, no duplicates:
  1. the acronym: remove dots, commas and anything in brackets, split into words, skip of, and, the, for,
     in, take each word's first letter; kept only if 2 letters or more;
  2. the shortName, lowercased, without dots;
  3. the aliases from `server/prisma/data/school-aliases.json`.
- **Slug:** the name lowercased, `&` becomes `and`, anything not a to z or 0 to 9 becomes `-`, no dashes at
  either end. If two slugs clash, the second gets `-2`.
- **Loading:** `server/prisma/seed.js` reads both JSON files, builds the rows and calls
  `prisma.school.createMany({ data, skipDuplicates: true })`. Running it again is safe.
  It skips schools that already exist, so new aliases also need a migration that adds them
  (see `20261229200000_add_school_aliases`).

## API

All routes are under `/api`. Bodies are JSON except the upload (multipart). Dates are ISO 8601 strings in
UTC. "Signed in" means the request has `Authorization: Bearer <token>`.

### Shared objects

```jsonc
// PublicUser: safe for anyone to see
{ "nickname": "kofi_codes", "stars": 125, "joinedAt": "2026-01-10T09:00:00.000Z" }

// OwnAccount: only from /auth/signup, /auth/login and /auth/me
{ "id": "ckx1...", "nickname": "sample_student", "email": "student@example.com",
  "role": "USER", "stars": 0, "joinedAt": "2026-01-10T09:00:00.000Z" }

// School
{ "id": 12, "name": "Kwame Nkrumah University of Science and Technology", "shortName": null,
  "aliases": ["knust"], "slug": "kwame-nkrumah-university-of-science-and-technology" }

// Course
{ "id": 40, "code": "CSC201", "title": "Data Structures" }

// PaperSummary: used in lists
{ "id": "ckx2...",
  "school": { "slug": "kwame-nkrumah-university-of-science-and-technology",
              "name": "Kwame Nkrumah University of Science and Technology", "shortName": null },
  "course": { "code": "CSC201", "title": "Data Structures" },
  "year": 2024, "semester": "FIRST", "examType": "END_OF_SEM", "level": 200,
  "uploader": { "nickname": "kofi_codes" },
  "fileKind": "IMAGES",                // or "PDF"
  "fileCount": 3,
  "thumbUrl": "https://res.cloudinary.com/...", // for a PDF: its first page, made by Cloudinary; null if there is none
  "voteCount": 12, "viewCount": 40, "createdAt": "2026-01-12T10:30:00.000Z" }

// PaperDetail: PaperSummary plus
{ "status": "ACTIVE",
  "files": [ { "id": "ckx3...", "url": "https://...", "thumbUrl": "https://...",
               "mimeType": "image/webp", "order": 1 } ],
  "viewer": { "hasVoted": false, "hasReported": false, "isOwner": false } }  // null for guests
```

`Paper.lecturer` stays in the database, but the API doesn't take or send it any more ([D-038](DECISIONS.md)).

Enum labels for screens: `FIRST` "1st semester", `SECOND` "2nd semester", `THIRD` "3rd semester"
(older papers only: new uploads take `FIRST` or `SECOND`, [D-040](DECISIONS.md));
`MIDSEM` "Mid-semester", `END_OF_SEM` "End of semester", `RESIT` "Resit", `OTHER` "Other".

### Routes

| Method and route | Auth | Request | Success response |
| --- | --- | --- | --- |
| `POST /auth/signup` | none | `{ "nickname", "email", "password" }` | `201 { "token", "user": OwnAccount }` |
| `POST /auth/login` | none | `{ "identifier", "password" }` (identifier = email or nickname) | `200 { "token", "user": OwnAccount }` |
| `GET /auth/me` | signed in | | `200 { "user": OwnAccount }` |
| `POST /auth/change-password` | signed in | `{ "currentPassword", "newPassword" }` | `204`, no body |
| `GET /schools` | none | | `200 { "items": [School] }` (all 318, sorted by name) |
| `GET /schools/:slug/courses?q=` | none | `q`: matches the start of the code or any part of the title | `200 { "items": [Course] }` (at most 20) |
| `GET /papers?school=&course=&year=&semester=&sort=&page=` | none | `school`: slug (optional: without one, papers from every school); `course`: code; `sort`: `newest` (default; with a `school`: by course code, then newest year) or `top`; `page`: from 1 | `200 { "items": [PaperSummary], "page", "pageSize": 20, "total" }` (active papers only) |
| `GET /papers/:id` | optional | | `200 { "paper": PaperDetail }` |
| `POST /papers/:id/view` | signed in | | `200 { "counted": true, "viewCount" }` (`counted: false` for a repeat or own view) |
| `POST /papers` | signed in | multipart: `schoolId`, `courseCode`, `courseTitle`, `year`, `semester`, `examType`, `level`? (100 to 400), `files[]` | `201 { "paper": PaperDetail }` |
| `DELETE /papers/:id` | owner or admin | | `204`, no body |
| `POST /papers/:id/vote` | signed in | | `200 { "voted": true, "voteCount" }` (`voted: false` after removing) |
| `POST /papers/:id/report` | signed in | `{ "reason", "note"? }` (see "Report reasons") | `200 { "reported": true, "hidden": false }` |
| `GET /users/:nickname` | none | | `200 { "user": PublicUser, "papers": [PaperSummary] }` (active papers, newest first, at most 50) |
| `GET /leaderboard` | none | no filters ([D-018](DECISIONS.md)) | `200 { "items": [ { "rank", "nickname", "stars" } ] }` (top 50; the same stars share a rank) |
| `GET /health` | none | | `200 { "ok": true }` (for Render's health check; not in the brief) |

**Report reasons** ([D-028](DECISIONS.md)): `reason` is one of `WRONG_DETAILS`, `UNREADABLE`,
`NOT_A_PAST_QUESTION`, `PERSONAL_DATA`, `OFFENSIVE`, `OTHER`. `note` is optional, at most 200 characters.
Neither is ever returned by the API; admins read them in Prisma Studio.

### Error shape and codes

Every failure, from every route:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Year must be between 2000 and 2026.", "fields": { "year": "Year must be between 2000 and 2026." } } }
```

`code` and `message` are always there. `fields` is only there for form errors, keyed by field name.
`message` is written for the person using the app, in plain words.

| Code | Status | When |
| --- | --- | --- |
| `VALIDATION_ERROR` | 400 | A field is missing or wrong (`fields` says which) |
| `TOO_MANY_FILES` | 400 | More than 10 files |
| `MIXED_FILES` | 400 | Images and a PDF together, or more than one PDF |
| `NO_FILES` | 400 | An upload with no files |
| `INVALID_CREDENTIALS` | 401 | Wrong email or nickname, or wrong password; a wrong current password when changing it |
| `UNAUTHENTICATED` | 401 | No token, a bad token or an expired token |
| `FORBIDDEN` | 403 | Signed in, but not allowed (for example deleting someone else's paper) |
| `OWN_PAPER` | 403 | Upvoting your own paper ([D-016](DECISIONS.md)) or reporting it ([D-019](DECISIONS.md)) |
| `NOT_FOUND` | 404 | No such school, paper or user, or the paper is hidden |
| `NICKNAME_TAKEN` | 409 | Sign up with a nickname already in use |
| `EMAIL_TAKEN` | 409 | Sign up with an email already in use |
| `ALREADY_REPORTED` | 409 | Reporting the same paper twice |
| `FILE_TOO_LARGE` | 413 | A file over 10 MB |
| `UNSUPPORTED_FILE_TYPE` | 415 | Not JPEG, PNG, WebP or PDF (judged by content) |
| `HEIC_NOT_SUPPORTED` | 415 | An iPhone HEIC photo |
| `RATE_LIMITED` | 429 | Too many wrong logins, sign-ups or uploads. The message says how long to wait; for logins and sign-ups the `Retry-After` header has the seconds |
| `SERVER_ERROR` | 500 | Anything unexpected (details go to the server log only) |

## Mock data rules

The frontend builds on mocks until days 8 to 10 ([ARCHITECTURE.md](../ARCHITECTURE.md#mocks-and-vite_use_mocks)).

1. **Same shapes:** every mock function returns exactly the success response or the error shape above,
   with the same status meaning. If a mock needs a field the contract doesn't have, change the contract
   first.
2. **Fictional only:** made-up nicknames (`kofi_codes`, `ama_reads`, `study_buddy`), the sample user
   `sample_student` with `student@example.com`, and placeholder page images made by the team (for example
   a page that says "Sample question paper"). Never a real student, email or phone number.
3. **Real schools are fine:** the school list is public, so mocks may use real school names, for example
   10 schools copied from `schools.json`.
4. **Enough to see every state:** at least 3 schools with 3 courses each, 30 papers across several years
   and both semesters, one PDF paper, 5 uploaders, and a course with no papers (empty state).
5. **Delays and failures:** each call waits 300 to 800 ms. Adding `?mock=error` to the page URL makes the
   next call fail with `SERVER_ERROR`; `?mock=empty` makes lists come back empty.
6. **Writes work in memory:** sign up, upload, vote and report change the in-memory store, so the screens
   react; a page reload resets it.
7. **No network:** mocks never call the real API or any other site.
