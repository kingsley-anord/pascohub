# 08 Roadmap: the 14-day plan

Day 1 is the day the repo is set up (2026-12-28). Tasks: backend `B-` in
[06-backend-plan.md](06-backend-plan.md), frontend `F-` in [05-frontend.md](05-frontend.md), design `DS-` in
[DESIGN.md](DESIGN.md), content and testing `CT-` below.

## The plan

| Days | Work | Done when |
| --- | --- | --- |
| 1 to 2 | Repo set up from the package, roles assigned, free accounts created, data contract frozen, schools seeded, product name chosen | `npx prisma migrate dev` and the seed run; searching `knust` returns KNUST first; [Q-001](OPEN-QUESTIONS.md) closed |
| 3 to 7 | Frontend builds every screen on mocks; backend builds the API | Every screen works on mocks; every endpoint works in Thunder Client or Postman |
| 8 to 10 | Frontend switches to the real API; first deploy | Upload, search, view and vote work on the live site |
| 11 to 12 | Content team uploads 50 or more real papers from 3 to 5 schools; bug fixes | Real course codes return real results |
| 13 to 14 | Code freeze, demo script, presentation | The [smoke test](07-testing.md#smoke-test-for-the-demo) runs without touching code |

## Day by day

| Day | Lead | Schema owner | Backend | Frontend | Design | Content and testing |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Merge the set-up PR, apply GitHub settings, assign issues, B-01, F-01 | Neon account, start B-02 | Neon and Cloudinary accounts, read the contract | Read the contract and screens | DS-01 name shortlist | CT-01 collect papers, CT-02 short names list |
| 2 | Close contract questions, freeze the contract | B-02, B-03 | Start B-04, B-05 | F-02 mock store | Name vote (Q-001), DS-06 layouts | CT-01, CT-02 |
| 3 | Review, merge | Help backend, review schema questions | B-04, B-06 | F-03 | DS-02 to DS-05 | CT-03 test phones list |
| 4 | Review, merge | Add `school-aliases.json` entries from CT-02 | B-05, B-06 | F-04, F-05 | DS-05 tokens merged | CT-01 |
| 5 | Review, merge | | B-07 | F-06 | Help frontend with layouts | CT-01 |
| 6 | Review, merge | | B-08, B-09 | F-07, F-10 | Review screens against the design | CT-04 test on mocks (TC-27) |
| 7 | Review, merge; check every endpoint exists | | B-10, B-11, B-12 | F-08, F-09, F-11 | | CT-04 |
| 8 | B-13 first deploy (with schema owner) | Production database, seed | Fix contract differences | F-12 switch to the real API | | CT-05 test the live site |
| 9 to 10 | Review fixes, second release | | Bug fixes | F-12, bug fixes | Icons, favicon | CT-05, report bugs as issues |
| 11 to 12 | Release fixes | Check data | Bug fixes | Bug fixes | Slides | CT-06 upload 50 or more real papers |
| 13 | Code freeze (only fixes for the smoke test) | | | | Slides | CT-07 demo script |
| 14 | Demo | | | | | Presentation |

## Content and testing tasks

| ID | Task | Owner role | Target day |
| --- | --- | --- | --- |
| CT-01 | Collect real past question papers from 3 to 5 schools (photos or PDFs). Cover any names, index numbers or answers written on them. Keep a list: school, course code, title, year, semester | content | 1 to 10 |
| CT-02 | List the short names and nicknames students use for the 20 biggest schools (for example `umat` for the University of Mines and Technology), checked against `schools.json`; give it to the schema owner for `school-aliases.json` | content | 3 |
| CT-03 | List the phones the team will test on (at least one older Android, one iPhone) and their browsers | testing | 3 |
| CT-04 | Run the test cases on mocks at 360 px and on a laptop; report each failure as an issue | testing | 6 to 7 |
| CT-05 | Run the test cases on the live site, on the phones from CT-03 | testing | 8 to 10 |
| CT-06 | Upload the collected papers through the live site, each with the right school and course code | content | 11 to 12 |
| CT-07 | Write the demo script from the smoke test, rehearse it twice, prepare the presentation | content | 13 |

## Every day

- **10-minute stand-up** (call or chat): what I finished, what I'm doing today, what blocks me.
- **Every morning**, merge `develop` into your branch ([CONTRIBUTING.md](../CONTRIBUTING.md)).
- **The lead** reviews open PRs at least twice a day, and updates [STATUS.md](STATUS.md) from the merged notes.

## If time runs short

Cut in this order: reporting, then the leaderboard ([D-018](DECISIONS.md)). Upload, search, view and
stars on the profile stay. Record a cut in [DECISIONS.md](DECISIONS.md).

If someone stops showing up, only their issue stalls: the lead unassigns it, and anyone can pick it up from
the issue and their branch.
