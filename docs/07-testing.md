# 07 Testing

What to check, how, and the smoke test for the demo. Each test names the requirement it proves
([02-requirements.md](02-requirements.md)). Status: `[ ]` not run, `[x]` passed (date, who), `[!]` failed
(issue number).

Most tests are manual: in the browser, or with Thunder Client or Postman against the API. The pure
functions (school acronyms, the search ranking, course code normalising) are worth small automated tests
with Vitest: put `<name>.test.js` next to the code and run `npm test` in `client/` or `server/`.

## Test cases

| ID | Checks | Steps | Expected | Status |
| --- | --- | --- | --- | --- |
| TC-01 | FR-SCH-06 | Type `knust`, then `K.N.U.S.T`, in the school picker | Kwame Nkrumah University of Science and Technology is first both times | [ ] |
| TC-02 | FR-SCH-04 | Type `ug`, then `legon` | University of Ghana is first | [ ] |
| TC-03 | FR-SCH-04 | Type `gctu`, then `gtuc` | Ghana Communication Technology University is first | [ ] |
| TC-04 | FR-SCH-07 | Type `ucc` | Both University of Cape Coast and Unique Citizens College are shown; neither is picked | [ ] |
| TC-05 | FR-SCH-08 | Type a school name but don't pick it, then try to continue | Nothing is saved; the field asks you to pick a school | [ ] |
| TC-06 | FR-SCH-01 | After seeding, count schools in Prisma Studio | 318 | [ ] |
| TC-07 | FR-CRS-01 | Upload under `csc 201`, then `CSC-201`, then `CSC201` at the same school | One course, `CSC201`, with 3 papers | [ ] |
| TC-08 | FR-AUTH-02 | Sign up twice with the same nickname | Second time: `NICKNAME_TAKEN` next to the nickname field | [ ] |
| TC-09 | FR-AUTH-05 | Log in with the nickname instead of the email | Signed in | [ ] |
| TC-10 | FR-AUTH-06 | Log in with a wrong password 6 times, then with the right one. Do the same with a name that has no account | Tries 1 to 5 say the login is wrong. From the 6th, also with the right password: `RATE_LIMITED`, with the minutes to wait. Both names behave the same | [ ] |
| TC-11 | FR-SYS-02 | Open the JSON of `/papers`, `/papers/:id`, `/users/:nickname`, `/leaderboard` | No `email` or `passwordHash` anywhere | [ ] |
| TC-12 | FR-UPL-03 | Upload 10 photos, then 11 | 10 works; 11 gets `TOO_MANY_FILES` | [ ] |
| TC-13 | FR-UPL-03 | Upload 2 photos and a PDF together | `MIXED_FILES` | [ ] |
| TC-14 | FR-UPL-04 | Rename a `.txt` file to `.jpg` and upload it | `UNSUPPORTED_FILE_TYPE` | [ ] |
| TC-15 | FR-UPL-05 | Pick an iPhone HEIC photo in Safari, then in Chrome on Android or a laptop | Safari: it uploads. Chrome: the clear message about HEIC | [ ] |
| TC-16 | FR-UPL-06 | Upload a phone photo taken with location on; download the stored image and open it in an EXIF viewer | No GPS or other EXIF data; the image is upright | [ ] |
| TC-17 | FR-UPL-04 | Upload a PDF over 10 MB | `FILE_TOO_LARGE` | [ ] |
| TC-18 | FR-UPL-08 | After uploads, check the server folder and Cloudinary | No files on the server; files in `CLOUDINARY_FOLDER` | [ ] |
| TC-19 | FR-STAR-01 | As user B, open user A's paper twice today | `viewCount` and A's stars go up once | [ ] |
| TC-20 | FR-STAR-02 | Open the paper as a guest, then as its uploader | Neither changes `viewCount` or stars | [ ] |
| TC-21 | FR-STAR-04 | As user B, upvote A's paper, then press again | A's stars +5, then back; `voteCount` +1, then back | [ ] |
| TC-22 | FR-REP-02 | Report a paper from 3 different accounts | After the 3rd it is hidden, gone from search, and its stars are off the uploader | [ ] |
| TC-23 | FR-PAP-03 | Open a hidden paper as a guest, then as its uploader | Guest: Not found. Uploader: sees it, marked hidden | [ ] |
| TC-24 | FR-PAP-04 | Delete your own paper; try to delete someone else's | Yours: gone, and its Cloudinary files too. Theirs: `FORBIDDEN` | [ ] |
| TC-25 | FR-LDR-01 | Open the leaderboard | The top 50 users by stars, highest first; nobody with 0 stars; no school filter | [ ] |
| TC-26 | FR-SYS-01 | Send a bad request to each route | Every error has the `{ error: { code, message } }` shape | [ ] |
| TC-27 | FR-SYS-04 | Open every screen at 360 px, 768 px and 1280 px, with `?mock=empty` and `?mock=error` | Loading, empty and error states all show and nothing overflows | [ ] |
| TC-28 | FR-SYS-05 | Open the live site after the API has slept for 20 minutes | The "waking up" message shows, then the page loads | [ ] |
| TC-29 | mocks | Set `VITE_USE_MOCKS=false`, restart, repeat TC-01, TC-12 and TC-21 | Same results against the real API | [ ] |
| TC-30 | deploy | On the live site, open `/papers/<id>` directly and reload | The paper page loads (no host 404) | [ ] |
| TC-31 | FR-STAR-05, FR-REP-04 | Open your own paper; then send `POST /papers/:id/vote` and `POST /papers/:id/report` for it with your token (Thunder Client) | No upvote or report button on the page; both calls get `OWN_PAPER` and change nothing | [ ] |
| TC-32 | F-13 | On the live site, install the app on an Android phone (Chrome) and an iPhone (Safari), then open it from its icon | It opens full screen with the PascoBooks icon and name; log in and upload work | [ ] |
| TC-33 | F-13 | In the installed app, turn on flight mode and open it | The app opens and says it can't reach PascoBooks; "Try again" works once back online | [ ] |
| TC-34 | FR-AUTH-06, deploy | On the live site, log in with a wrong password 6 times on one phone's mobile data, then log in on another network | The first phone gets `RATE_LIMITED`; the other logs in | [ ] |
| TC-35 | FR-AUTH-08 | As a guest, open `/`, choose "Browse without signing in" and reload; then log in and log out | The welcome screen shows first, Home after browsing and after the reload, and the welcome screen again after logging out | [ ] |
| TC-36 | FR-AUTH-08 | As a guest on a new device, open a shared `/papers/<id>` link | The paper opens, with no welcome screen | [ ] |
| TC-37 | D-032 | Switch the phone between light and dark mode with the app open, on every screen | The colours and the status bar follow at once, and all text is easy to read | [ ] |
| TC-38 | FR-UPL-13 | On a phone, upload a new camera photo at its largest size, held sideways and then upright | It uploads, is upright, and the smallest text is easy to read | [ ] |
| TC-39 | FR-UPL-14 | Press Upload with fields missing; then fill all in and press it in flight mode | The message is next to the button and the first problem is shown; then "You're offline", with everything still filled in | [ ] |
| TC-40 | FR-BOOK-01, FR-BOOK-02 | As a guest, open "Free textbooks" from Home and tap every link | Each opens the right subject on the library's own website, in a new tab | [ ] |
| TC-41 | D-037 | On a phone that was signed in before the rename, and with the app installed, open it and accept the update | Still signed in; every screen says PascoBooks. The name under the icon can take some days to change | [ ] |
| TC-42 | FR-SYS-07 | On Android Chrome and iPhone Safari, open the menu at the top right and choose Install app; then open the installed app and its menu | Chrome asks to install or the steps show; the iPhone steps match the phone. The installed app has no Install app row | [ ] |
| TC-43 | FR-SYS-07 | On a phone as a guest: tap Upload and log in; log out from the menu; open `/profile` and log in | Upload, then your own profile, opens after logging in. The bottom bar has Home, Search, Upload and Leaders | [ ] |
| TC-44 | FR-SCH-06, FR-SCH-08 | On a phone, open Upload and tap School; scroll the list; then type `knu`, and the first 3 letters of a small college | 20 well-known schools show and scroll, with no arrow in the field. KNUST, then the college, show without pressing anything | [ ] |
| TC-45 | FR-CRS-06 | On Upload, type a code that isn't listed, like `ABC 199`, and go to the next field; add a title and upload | The code stays, the title can be typed, the paper is saved under `ABC199`, and the next person sees the course in the list | [ ] |
| TC-46 | FR-UPL-02 | Open an older paper with a lecturer, and one with a level over 400 | Both open. No lecturer is shown; the level is | [ ] |
| TC-47 | D-039 | Open Home on a phone, a tablet and a computer, in light and dark mode | The same navy top with the greeting and the search box over its edge. One logo and one account menu; the bottom bar only on the phone | [ ] |
| TC-48 | FR-UPL-15 | Open the semester list on Upload and in Search; open an older paper from a 3rd semester | Only 1st and 2nd are offered. The older paper says 3rd semester | [ ] |
| TC-49 | FR-SCH-09 | Look at the school list on Upload, Search and Home, in light and dark mode; add a logo file, build, and look again | Every school has a badge you can read, in the same colour everywhere. The logo replaces that school's badge | [ ] |
| TC-50 | FR-UPL-13, D-042 | On a phone, pick 3 large photos and upload them on a slow connection; try once with the internet off | The star spins while the photos are made ready, then the line and the percentage show how much is sent. Offline, the star goes and the message says what to do | [ ] |
| TC-51 | NFR-05 | Search, then open a photo paper and a PDF: in light and dark mode, with "reduce motion" on, and with a screen reader | The star shows until the papers or pages do. With reduced motion nothing moves. The screen reader says what is loading | [ ] |
| TC-52 | D-043 | Look at the loading star in `/ui`, in light and dark mode, then with "reduce motion" on | The star and the line show red to violet, clear on the page and on cards. The colours flow along the line without a jump. With reduced motion both stand still | [ ] |
| TC-53 | FR-UPL-16 | Upload a paper in light and in dark mode; tap a link while it snows; refresh, then go back. Try an upload with the internet off, and one with "reduce motion" on | The paper opens at once with the message and 3 seconds of snow you can see. Links work through it. No snow after a refresh or Back, or when the upload fails. With reduced motion only the message shows | [ ] |
| TC-54 | FR-SYS-08 | As a guest and signed in, choose the theme that is not your phone's, open every page, close the app and open it again. Then choose Same as device and switch the phone. Do it once with the keyboard and once with a screen reader | Every page and the status bar have the chosen colours, with no flash of the others. The menu has a tick at the choice, and a screen reader says it. Same as device follows the phone at once | [ ] |
| TC-55 | FR-SRCH-05 | Open a school with more than 20 papers and go through the pages; then try the course, year and semester filters, and Top | One heading per course with code and title, codes in order, newest year first. A course that goes on is first on the next page. The filters keep the headings. Top is one plain list | [ ] |
| TC-56 | D-047 | On a small and a large phone, tap through the four tabs, then open About, Free textbooks, a paper and a profile. Look at a tablet and a computer too | The tab's name is in the exact middle and changes with the tab; the other pages show none. Nothing overlaps or wraps at 320 px. Tablets and computers look as before | [ ] |
| TC-57 | FR-AUTH-06 | Log in with a wrong password 4 times, then with the right one; log out and do it again | It never says to wait | [ ] |
| TC-58 | FR-UPL-07 | Upload a PDF, then look at it and at an older PDF on Home, in Search and on a profile. Then block `res.cloudinary.com` in the browser and reload | The first page shows. When blocked, the PDF box shows instead | [ ] |
| TC-59 | FR-LDR-01 | Open the leaderboard with 1, 2, 3 and more people, and with people who have the same stars, on a phone and a computer, in light and dark mode | The podium has as many steps as people, up to 3. The same stars: the same number and height | [ ] |
| TC-60 | D-049 | On a phone and a computer, open Search, Upload and Leaderboard, also with a screen reader; look at a course whose title is stored in capitals | On the phone only the top bar shows the name, and the screen reader still finds one heading. Computers show the heading. The title is in title case | [ ] |
| TC-61 | FR-AUTH-10 | On your own profile choose Change password. Try a wrong current password, a short new one and two that differ; then do it right. Log out and log in with the old and the new password | Each mistake shows under its field. After the change a message shows and you stay logged in. Only the new password logs in. Other profiles have no such button | [ ] |
| TC-62 | FR-AUTH-10 | Enter a wrong current password 6 times, then the right one | From the 6th try, also with the right password, it says how many minutes to wait. Logging in still works | [ ] |

## Smoke test for the demo

Run it on the live site the day before the demo and again an hour before. Nothing in it should need a code
change. Use a phone for steps 3 to 7.

1. Open the API's `/api/health` a minute early (it sleeps when idle) and wait for `{ "ok": true }`.
2. Open the site. The welcome screen shows; choose "Browse without signing in". Home loads with the school picker and the latest papers.
3. Type `knust`: KNUST is first. Pick it, pick a course with papers, filter by year.
4. Open a paper: pages load and scroll; the uploader's nickname shows.
5. Sign up as a new demo user (a made-up nickname and an `@example.com` email).
6. Upload a paper from the phone's camera: 2 photos, a real course code. It opens on its new page.
7. Find the new paper through search.
8. On a second device, signed in as another user: open and upvote the paper.
9. On the first device: the profile's stars went up (+1 view, +5 upvote); the leaderboard shows it.
10. Report flow (if not cut): show the report form. Don't hide a real paper on stage.
11. Log out: the welcome screen shows. Open a paper as a guest: it opens, with the "log in so your views count" line.

If a step fails on the day: skip it, say what it would do, and note it in [STATUS.md](STATUS.md) afterwards.
