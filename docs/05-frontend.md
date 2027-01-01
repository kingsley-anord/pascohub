# 05 Frontend

Every screen, what it shows, its states, and the frontend tasks. Data shapes come from
[04-data-contract.md](04-data-contract.md); colours and fonts from [DESIGN.md](DESIGN.md). Screens are
built on mock data first ([ARCHITECTURE.md](../ARCHITECTURE.md#mocks-and-vite_use_mocks)).

## Screens

| ID | Screen | Route | Who | Data |
| --- | --- | --- | --- | --- |
| S-01 | Home | `/` | everyone | `GET /schools`, `GET /papers` |
| S-02 | Search results | `/search?school=&course=&year=&semester=&sort=&page=` | everyone | `GET /papers`, `GET /schools/:slug/courses` |
| S-03 | Paper | `/papers/:id` | everyone (hidden papers: owner and admin) | `GET /papers/:id`, `POST /papers/:id/view`, `/vote`, `/report`, `DELETE /papers/:id` |
| S-04 | Upload | `/upload` | signed in | `GET /schools`, `GET /schools/:slug/courses`, `POST /papers` |
| S-05 | Sign up | `/signup` | guests | `POST /auth/signup` |
| S-06 | Log in | `/login?next=` | guests | `POST /auth/login` |
| S-07 | Profile | `/u/:nickname` (`/profile` opens your own; guests log in first) | everyone | `GET /users/:nickname`, `POST /auth/change-password` |
| S-08 | Leaderboard | `/leaderboard` | everyone | `GET /leaderboard` |
| S-09 | Not found | any other path | everyone | none |
| S-10 | Welcome | `/`, in place of S-01 | guests who haven't chosen to browse | `POST /auth/login` |
| S-11 | Free textbooks | `/books` | everyone | none (`libraries.js`) |
| S-12 | About | `/about` | everyone | none |

Every screen has a loading state (a skeleton shaped like the real content), an empty state (says what is
missing and what to do next) and an error state (the API's `message` and a "Try again" button).
Pages never link to Upload, not even when empty: the navigation always has it.

### S-01 Home
- Guests see S-10 here first, until they sign in or choose to browse.
- A navy top section with "Hi, <nickname>" (guests: "Welcome") and "Which paper are you looking for?". The search box
  sits half over its bottom edge. The same on phones and computers ([D-039](DECISIONS.md)).
- Phones: the navy top has the same bar as other pages (logo, "Home", account menu), and there is no header. From 768 px: the header has them, and
  the navy top continues under it in the same colour. The greeting is as wide as the search box and starts where it does.
- The school picker as a round search box ([School search ranking](#school-search-ranking)).
- Round shortcuts (school badges) for GCTU, KNUST, UG and UCC, each opening S-02 for that school, and More, which shows all
  20 well-known schools in place (Less closes them). Other schools are found with the search box. The shortcuts work even
  when the school list doesn't load. The list: `client/src/features/home/popularSchoolList.js`.
- Picking a school opens S-02 for that school.
- A small card that opens S-11. It is the only way there: the navigation doesn't have it.
- The newest paper from any school as one large card, then "Latest papers": the next 6 in two columns (three from
  768 px), with "View all" to S-02. Each has the first page (a PDF box if a PDF's can't load), course code, title, school, year and semester.
- Empty: "No papers yet. New uploads will show here." (the school list is never empty: 318 schools).
- Errors: the school list and the latest papers load apart, so if one fails the other still works.

### S-02 Search results
- Without a school: the school picker, then the papers of every school, with the sort switch and pages.
- The chosen school at the top (tap to change), a course autocomplete (code and title), year and
  semester filters, and a sort switch (By course, Top). Without a school the switch says Newest and Top.
- By course: one heading for each course with its code and title, and its papers under it, newest year first. A course that
  goes on over the page has its heading there again. These cards start with the year and semester, not the course.
- Top, and the papers of every school: one plain list.
- A list of paper cards: first page (a PDF box if a PDF's can't load), course code and title, year, semester, exam type,
  uploader nickname, vote count.
- Loading: the loading star (`LoadingStar`), also after a new filter, sort or page.
- 20 per page with Next and Previous. Filters live in the URL, so a search can be shared.
- Empty: "No papers yet for this course", or "No papers match these filters" with a button that clears year and semester.

### S-03 Paper
- The paper's details, then the pages: images in order, lazy loaded, tap to open full size. For a PDF, an
  "Open PDF" button (phones) and the PDF shown in the page on wider screens.
- Loading: the loading star, for the paper, then on each photo or the PDF until it shows. A photo that fails keeps its own
  "Try again". Browsers don't always say when a PDF fails, so its star goes after 30 seconds at the latest.
- Upvote button with the count (filled when the viewer has voted). Hidden on the viewer's own paper.
- Report button: a short form with the reason list ([D-028](DECISIONS.md)). Hidden on the viewer's
  own paper.
- Delete button for the owner and admins, behind a confirmation.
- When a signed-in viewer opens the page, call `POST /papers/:id/view` once.
- Guests see a line: "Log in so your views give the uploader stars."
- Not found: hidden or missing papers show S-09's message.

### S-04 Upload
- Fields in this order: school (picker), course code, course title, year, semester,
  exam type, level (optional: 100 to 400), files.
- Course code: suggests courses at that school. Any other full code shows "Add CSC205 as a new course", and the
  person writes its title. Listed courses fill in the title themselves. The title field is always there, so nothing moves
  under a tap. A code that was typed but not picked counts when the person leaves the field.
- Files: pick up to 10 photos or one PDF. Show each file's name, size and a small preview; allow removing
  one. Large photos are made smaller, and HEIC turned into JPEG, as they are picked
  (`shrinkPhoto.js`, one at a time). Say so next to the field, with the 10 MB limit for a PDF.
- Check sizes and counts in the browser before sending, but the server's answer is final.
- A note above the button: "Upload question papers only. Cover any names or index numbers first."
- Below the note, a tick box, off by default: "I'm allowed to share this paper." Upload does not work until it
  is ticked; trying shows "Tick the box to confirm you can share this paper." (FR-UPL-12). Use `CheckboxField`.
- While files are made ready, the loading star shows below the file button with "Getting file 1 of 3 ready".
- While uploading: the button is disabled and the loading star below it shows how much is sent, as a percentage and by its
  rainbow line. Success, once the server confirms: open S-03 for the new paper at once, with the message "Paper uploaded
  successfully" and 3 seconds of snow over it (`celebrate.js`).
- Errors: show each field's message from `fields` next to it, a summary next to the Upload button, and go to the
  first field with a problem. Being offline, a lost connection, a very slow one and no answer each have their own
  message (`lib/sendForm.js`).
- What is filled in stays while the app is open, also after logging in again (`draft.js`). A reload loses it.

### S-05 Sign up and S-06 Log in
- Sign up: nickname (with the rules shown), email, password. A note: "Your email stays private. Only your
  nickname is shown."
- Log in: email or nickname, password.
- After success, go to `next` (if it is a path inside the app) or Home.
- Errors: `NICKNAME_TAKEN` and `EMAIL_TAKEN` next to their field; `INVALID_CREDENTIALS` above the form.

### S-07 Profile
- Nickname, stars (large), join date, and the user's active papers as cards. Your own has
  Share PascoBooks (the phone's share menu, or else it copies the link), Change password and Log out.
- Change password opens a dialog: current password, new password, confirm new password (FR-AUTH-10). A wrong current
  password shows under its field; success closes the dialog and shows a message.
- Empty: "No papers yet."

### S-08 Leaderboard
- The first three on a podium, the first in the middle; with fewer people, fewer steps. People who share a rank stand
  equally high. From the 4th person on, a list. Everyone shows once.
- Rank, nickname (links to the profile), stars. Top 50. One list for everyone, no school filter
  ([D-018](DECISIONS.md)).
- Empty: "No stars yet."

### S-10 Welcome
- Only at `/`, only for guests, and with no top or bottom navigation. Any other link opens directly.
- Log in (the same form rules and messages as S-06), "Create account" (opens S-05) and "Browse without signing in".
- All three lead to Home. Browsing is remembered on the device until someone logs out.
- Logging out, from any page, comes back here.

### S-11 Free textbooks
- One card for each subject, with a link to each library that has a page for it. Then "Every subject": all the libraries,
  with a line about each. Links open the library's own website in a new tab.
- Everything comes from `client/src/features/books/libraries.js`. To add a library or a subject, change only that file and
  follow the rules at its top.

### S-12 About
- What the app is, how to use it in 3 steps, the rule to upload only papers you may share, and that it is a student team
  project. Never add team members' names or contact details. The account menu opens it.

### S-09 Not found
- "We can't find that page or paper" and a button back to Home.

## Shared pieces

Shared components live in `client/src/components/` and are listed in [COMPONENTS.md](COMPONENTS.md); see them all
at `/ui`. Use them, and never create duplicates. The `SchoolPicker` and `CourseAutocomplete` live in `client/src/features/schools/` and are
reused by S-01, S-02 and S-04.

When the API is slow (it sleeps when idle), any request still waiting after 5 seconds shows "Waking up the
server, this can take up to a minute" (FR-SYS-05).

## Responsive rules

- Build for a 360 px wide phone first, then widen. Check 360 px, 768 px and 1280 px.
- Tap targets at least 44 px high; inputs at least 16 px text (stops phones zooming in).
- One column on phones; paper cards in a grid from 768 px.
- Course titles stored in capitals show in title case (`showCourseTitle`); the stored title never changes.
- Lists show thumbnails only; full images load on S-03 with `loading="lazy"`.
- Navigation: a top bar with the logo, Search, Upload, Leaderboard and the account menu. On phones it has the
  logo and name on the left, the open tab's name in the exact middle and the account menu on the right, and the links move to a floating glass bar at the
  bottom: Home, Search, Upload, Leaders. Your own profile is in the account menu, not in the bar.
- The name in the middle is the one the bottom bar marks (`components/tabs.js`). Other pages, like a paper or About, show none.
  Screen readers skip it: each page keeps its one `h1`. On phones, Search (before a school is picked), Upload and
  Leaderboard keep it for screen readers only (`isInTopBar` in `PageHeader`). The logo and the app's name are smaller on phones to make room.
- Guests can open every link. Upload asks them to log in first, then opens.
- Light or dark is the person's choice, or else the device's setting, also for the browser's and the phone's status bar
  ([DESIGN.md](DESIGN.md#colours)).

## Account menu

The circle at the top right shows a person icon, the same for guests and signed-in people (FR-SYS-07).

- Signed in: the nickname, then My profile, About, Install app, Share app, Theme, Log out.
- Guests: Log in, About, Install app, Share app, Theme.
- Theme: Light, Dark or Same as device, with a tick at the chosen one. The menu stays open after a choice. It is kept in
  `localStorage` (`lib/theme.js`), so logging out doesn't change it.
- Install app opens the browser's own question where there is one (Chrome, Edge). Otherwise it shows the steps for Android
  Chrome and iPhone Safari. It is hidden when the app is open as an app, and in a Chrome or Edge tab once it is installed.
  Safari can't tell a tab that the app is installed, so there it stays.

## School search ranking

The picker loads all schools once (`GET /schools`, about 318 rows) and filters in the browser.

On Upload and Search, tapping the empty field shows 20 well-known schools
(`client/src/features/schools/wellKnownSchools.js`). The big search box on Home doesn't: it has shortcuts under it.
There is no arrow in the field, and nothing to press: the list changes with each letter.

Each school has a round badge (`SchoolBadge`): the logo from `client/public/school-logos/<slug>.png` if that file was there
when the app was built, or else its short name or initials on one of eight colours, worked out from the slug. How to add a
logo: [client/public/school-logos/README.md](../client/public/school-logos/README.md).

1. **Normalise** the typed text and each school's name the same way: lowercase, remove dots, turn commas
   and dashes into spaces, collapse repeated spaces, trim. `K.N.U.S.T` becomes `knust`.
2. **Rank** each school by the first rule it matches:
   1. the query equals its `shortName` or one of its `aliases`;
   2. its `shortName` or one of its `aliases` starts with the query;
   3. its name starts with the query;
   4. any word in its name starts with the query;
   5. its name contains the query.
3. Within the same rank, the well-known schools come first, then sort by name. Show every match, in a list that scrolls.
   Schools that match nothing are not shown.
4. If several schools share an alias, they are all shown in rank 1. Never pick one automatically.
5. Show the short name next to the name when there is one (for the well-known schools it is in `wellKnownSchools.js`).
6. Keyboard: up and down move, Enter picks, Escape closes. Picking sets the school's `id` and `slug`;
   typed text alone is never saved.

| Typed | First result |
| --- | --- |
| `knust`, `K.N.U.S.T` | Kwame Nkrumah University of Science and Technology |
| `ug`, `legon` | University of Ghana |
| `kn`, `knu` | Kwame Nkrumah University of Science and Technology |
| `gctu`, `gtuc` | Ghana Communication Technology University |
| `cape` | Cape Coast Technical University (its name starts with `cape`), then the schools with a word starting with `cape`, by name |

## Frontend tasks

One task, one issue, one branch. Each issue's scope is mainly its feature folder. F-05 to F-11 already have a route
and a placeholder page in their folder: replace the placeholder and leave the router alone.

| ID | Task | Screens | Owner role | Depends on | Target day |
| --- | --- | --- | --- | --- | --- |
| F-01 | Create the client app: Vite (React, JavaScript), Tailwind, React Router, ESLint, `npm run lint` and `npm run build`; empty router; `lib/config.js` | none | lead | nothing | 1 |
| F-02 | API layer: `lib/http.js` (base URL, token header, error shape, slow-server notice) and the mock store with data in `mocks/data/` | none | frontend | F-01 | 2 |
| F-03 | Layout and shared components, plus S-09 Not found | S-09 | frontend | F-01, DS-05 | 3 |
| F-04 | School picker and course autocomplete with the ranking rules | used by S-01, S-02, S-04 | frontend | F-02 | 4 |
| F-05 | Home | S-01 | frontend | F-03, F-04 | 4 |
| F-06 | Sign up, log in and the signed-in state (token, `/auth/me`, redirects: fill in `AuthRoot`, `RequireAuth`, `GuestOnly`) | S-05, S-06 | frontend | F-02, F-03 | 5 |
| F-07 | Search results | S-02 | frontend | F-04 | 6 |
| F-08 | Paper page: view, upvote, report, delete | S-03 | frontend | F-06, F-07 | 7 |
| F-09 | Upload form, with the permission tick box (FR-UPL-12) | S-04 | frontend | F-04, F-06 | 7 |
| F-10 | Profile | S-07 | frontend | F-03 | 6 |
| F-11 | Leaderboard | S-08 | frontend | F-02, F-03 | 7 |
| F-12 | Switch to the real API, fix differences, add the hosting rewrite file | all | frontend | B-13 | 8 to 10 |
| F-13 | Installable PWA: web app manifest, icons, full screen display, and a service worker that caches the app shell; test on Android and iPhone | all | lead | F-01 | 8 to 10 |
