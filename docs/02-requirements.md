# 02 Requirements

Each rule has an ID (`FR-<area>-NN`). Tasks, PRs and tests name the IDs they cover. API shapes and error
codes are in [04-data-contract.md](04-data-contract.md); screens are in [05-frontend.md](05-frontend.md).

Values marked **(provisional)** are a sensible default. Change one with a [DECISIONS.md](DECISIONS.md)
entry, then update it here.

## Accounts

| ID | Rule |
| --- | --- |
| FR-AUTH-01 | Sign up takes a nickname, an email and a password, and returns a token so the person is signed in at once. |
| FR-AUTH-02 | Nicknames are unique: 3 to 20 letters, digits or underscores, saved lowercase. `admin`, `api`, `support` and `moderator` are not allowed ([D-024](DECISIONS.md)). |
| FR-AUTH-03 | Emails are unique, stored lowercase, and never returned by any public endpoint or shown in the app. |
| FR-AUTH-04 | Passwords are at least 8 characters (provisional) and at most 72 bytes ([D-026](DECISIONS.md)), and stored only as a bcrypt hash. |
| FR-AUTH-05 | Log in takes an email or a nickname, plus the password. A wrong pair gives the same message whichever part is wrong. |
| FR-AUTH-06 | 5 wrong passwords for one name from one network block that pair for 15 minutes; 30 from one network block all its logins for 15 minutes. Only wrong passwords count, and a correct login resets the first count. Names with and without an account behave the same. The message says how long to wait ([D-048](DECISIONS.md)). |
| FR-AUTH-07 | `GET /auth/me` returns the signed-in user's own account, the only place their email is returned. An expired or bad token gives `UNAUTHENTICATED`. |
| FR-AUTH-08 | A guest who opens `/` sees a welcome screen: log in, create an account, or browse without signing in. The device remembers browsing until someone logs out. Other links never show it ([D-030](DECISIONS.md)). |
| FR-AUTH-09 | Sign up allows 10 tries per 15 minutes per network, counted apart from logins. |
| FR-AUTH-10 | A signed-in person changes their password with the current one and a new one that follows FR-AUTH-04. The form asks for the new one twice. 5 wrong current passwords block changes on that account for 15 minutes, on any network; a correct one resets the count. Logins on other devices keep working until they expire ([D-050](DECISIONS.md)). |

## Schools

| ID | Rule |
| --- | --- |
| FR-SCH-01 | The 318 GTEC-accredited tertiary schools are seeded from the supplied list ([04-data-contract.md](04-data-contract.md#seeding-schools)). |
| FR-SCH-02 | Each school has `name`, an optional `shortName` and `aliases` (a lowercase list). |
| FR-SCH-03 | At seed time an acronym is built from the name, skipping the words of, and, the, for, in. "Kwame Nkrumah University of Science and Technology" gives `knust`. It is added to `aliases`. |
| FR-SCH-04 | Extra aliases come from `server/prisma/data/school-aliases.json` and are merged at seed time (University of Ghana: `ug`, `legon`; GCTU: `gtuc`, its former name). |
| FR-SCH-05 | `GET /schools` returns the full list once; the frontend filters it in the browser. |
| FR-SCH-06 | Typing `knust`, `K.N.U.S.T`, `gctu`, `ug` or `legon` puts the right school first. The first 2 or 3 letters of a name or short name are enough to show a school. Ranking rules: [05-frontend.md](05-frontend.md#school-search-ranking). |
| FR-SCH-07 | If two schools share an alias, both are shown. The app never picks one by itself. |
| FR-SCH-08 | The school field is a pick-from-list autocomplete. Free text is never saved. On Upload and Search, tapping it shows 20 well-known schools before anything is typed. |
| FR-SCH-09 | Every list of schools shows a round badge for each school: its logo if we have the file, or else its short name or initials, always in the same colour. |

## Courses

| ID | Rule |
| --- | --- |
| FR-CRS-01 | Course codes are normalised on save: uppercase, spaces and dashes of any length removed. `csc 201`, `CSC-201` and `CSC201` all become `CSC201`. |
| FR-CRS-02 | A course belongs to one school. The same code at two schools is two courses. |
| FR-CRS-03 | A course is created the first time someone uploads under a new code at that school. Later uploads keep the first title (provisional). |
| FR-CRS-04 | Course autocomplete matches the code and the title, for one school. |
| FR-CRS-05 | A normalised code is 4 to 12 letters and digits (provisional). |
| FR-CRS-06 | Any signed-in person can add a course: typing a code that isn't listed offers it as a new course and asks for the title. |

## Uploads

| ID | Rule |
| --- | --- |
| FR-UPL-01 | Only signed-in users upload. Fields: school, course code, course title, year, semester, exam type; optional level. There is no lecturer field ([D-038](DECISIONS.md)). |
| FR-UPL-02 | Year is from 2000 to the current year; level is 100, 200, 300 or 400 ([D-038](DECISIONS.md)). Older papers with another level still show it. |
| FR-UPL-03 | Files: up to 10 images, or exactly one PDF. Never a mix. At least one file. |
| FR-UPL-04 | Each file is at most 10 MB. Allowed types: JPEG, PNG, WebP, PDF, checked from the file's content with `file-type`, not from its name or the browser's mimetype. |
| FR-UPL-05 | HEIC photos (iPhone default) become JPEG in the browser where it can read them. Otherwise they are rejected with a clear message telling the person how to send JPEG instead. The server never accepts HEIC. |
| FR-UPL-06 | Images are rotated upright, resized to 1600 px wide, saved as WebP at quality 75, with a 400 px thumbnail. Location and other EXIF data are removed. |
| FR-UPL-07 | PDFs are stored unchanged. Lists and Home show the first page as a picture, 400 px wide, that Cloudinary makes when it is first asked for; if it can't load, a PDF box shows ([D-049](DECISIONS.md)). |
| FR-UPL-08 | Files are stored on Cloudinary. The database keeps only URLs and storage keys. Nothing is saved on the server disk. |
| FR-UPL-09 | A user can upload at most 20 papers per day. |
| FR-UPL-10 | If saving fails after the files were uploaded, the uploaded files are deleted. |
| FR-UPL-11 | Uploading earns no stars. |
| FR-UPL-12 | The uploader must tick a box confirming they are allowed to share the paper. Until it is ticked, nothing uploads. Checked in the browser only for now ([D-023](DECISIONS.md)). |
| FR-UPL-13 | Large photos are made smaller in the browser before sending ([D-033](DECISIONS.md)): upright, at most 2000 px wide, still easy to read. PDFs are sent as they are. |
| FR-UPL-14 | When an upload fails, a message next to the Upload button says why, the first field with a problem is shown, and everything typed and chosen stays. |
| FR-UPL-15 | Semester is the 1st or the 2nd ([D-040](DECISIONS.md)). Older papers can have the 3rd, and still show it. |
| FR-UPL-16 | When the server confirms an upload, the message "Paper uploaded successfully" and a short snowfall show, once ([D-044](DECISIONS.md)). They never show for a failed upload, and never delay or block anything. |

## Search

| ID | Rule |
| --- | --- |
| FR-SRCH-01 | Without a school, the search page and the API give papers from every school ([D-029](DECISIONS.md)). With one, course, year and semester are optional filters. |
| FR-SRCH-02 | Only papers with status `ACTIVE` are returned. |
| FR-SRCH-03 | Results come 20 per page, sorted by newest (default; for one school see FR-SRCH-05) or top (most upvotes, then most views). |
| FR-SRCH-04 | Result lists show thumbnails, never full images. |
| FR-SRCH-05 | The papers of one school come course by course, in the order of the course codes, and in a course the newest year first, then the latest semester. The API sorts before it cuts the pages, so a course is never split up by another. Top stays one list ([D-046](DECISIONS.md)). |

## Paper page

| ID | Rule |
| --- | --- |
| FR-PAP-01 | Anyone can open an active paper: its details, its page images (or the PDF), the uploader's nickname, the vote count. |
| FR-PAP-02 | Full images load lazily, one after another as the person scrolls. A PDF opens in the browser's viewer. |
| FR-PAP-03 | A hidden paper is "not found" for everyone except its uploader and admins. |
| FR-PAP-04 | The uploader or an admin can delete a paper. Its Cloudinary files are deleted too, and its stars are taken off the uploader ([D-027](DECISIONS.md)). |

## Stars

| ID | Rule |
| --- | --- |
| FR-STAR-01 | A view counts once per signed-in viewer per paper per day (UTC day, which is Ghana time). |
| FR-STAR-02 | Guests can view papers, but their views do not count. The uploader's own views never count. |
| FR-STAR-03 | Each counted view is worth 1 star to the uploader ([D-015](DECISIONS.md)). |
| FR-STAR-04 | Each upvote is worth 5 stars. One upvote per user per paper; pressing again removes it and its stars. |
| FR-STAR-05 | Uploaders cannot upvote their own paper: the button is hidden and the server answers `OWN_PAPER` ([D-016](DECISIONS.md)). |
| FR-STAR-06 | When a paper is hidden, its stars are taken off the uploader. |
| FR-STAR-07 | `User.stars`, `Paper.viewCount` and `Paper.voteCount` change in the same `prisma.$transaction` as the view or vote row, using `{ increment: n }` or `{ decrement: n }`. |

## Reports

| ID | Rule |
| --- | --- |
| FR-REP-01 | A signed-in user can report a paper once, with a reason from a fixed list and an optional note of up to 200 characters ([D-028](DECISIONS.md)). |
| FR-REP-02 | After 3 reports from different users the paper becomes `HIDDEN` and leaves search, profiles and the leaderboard totals. |
| FR-REP-03 | An admin restores a hidden paper in Prisma Studio by setting `status` to `ACTIVE` and `reportCount` to 0. Its stars are not given back ([D-017](DECISIONS.md)). |
| FR-REP-04 | Uploaders cannot report their own paper: the button is hidden and the server answers `OWN_PAPER` ([D-019](DECISIONS.md)). |

## Profiles

| ID | Rule |
| --- | --- |
| FR-PROF-01 | Each user has a public profile: nickname, stars, join date and their active uploads. No email. |

## Leaderboard

| ID | Rule |
| --- | --- |
| FR-LDR-01 | The leaderboard lists the top 50 users by stars. Users with 0 stars are not listed. There is one leaderboard for everyone; no school filter ([D-018](DECISIONS.md)). People with the same stars share a rank (1, 1, 3), the older account first. |

## Free textbooks

| ID | Rule |
| --- | --- |
| FR-BOOK-01 | `/books` is open to everyone and lists free, legal textbook libraries by subject. One card on Home opens it. |
| FR-BOOK-02 | It only links to the libraries' own pages, in a new tab. PascoBooks never hosts or copies a book ([D-036](DECISIONS.md)). |

## System

| ID | Rule |
| --- | --- |
| FR-SYS-01 | Every error from the API has the shape `{ "error": { "code": "...", "message": "..." } }`. |
| FR-SYS-02 | Public queries never select `email` or `passwordHash`. |
| FR-SYS-03 | The API uses helmet, allows only the frontend's origin (cors) and applies the rate limits above. |
| FR-SYS-04 | Every screen handles loading, empty and error states and works on a phone first (360 px wide), in light and dark mode. |
| FR-SYS-05 | When the API takes more than 5 seconds to answer (it sleeps when idle), the screen says it is waking up and can take up to a minute. |
| FR-SYS-06 | Unknown pages show the Not found screen with a way back to search. |
| FR-SYS-07 | The person icon at the top right opens a menu with your profile or Log in, About, Install app, Share app, Theme and Log out. Install app is hidden when the app is known to be installed. |
| FR-SYS-08 | Everyone, also guests, can choose Light, Dark or Same as device under Theme in the account menu. Same as device is the default. The choice is kept on that device, not in the account, and colours every page before it is drawn ([D-045](DECISIONS.md)). |

## Non-functional rules

| ID | Rule |
| --- | --- |
| NFR-01 | Text and controls pass WCAG AA contrast on their background ([DESIGN.md](DESIGN.md)). |
| NFR-02 | Every form field has a visible label; everything works with a keyboard. |
| NFR-03 | A search result page loads in under 3 seconds on a phone on mobile data once the API is awake (thumbnails only). |
| NFR-04 | No secrets in the repo; settings come from environment variables listed in [DEPLOYMENT.md](DEPLOYMENT.md). |
| NFR-05 | People can see and hear (with a screen reader) that something is loading. Nothing spins or moves for people who ask for less motion. |
