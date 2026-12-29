# 01 Overview

## What it is

**PascoBooks: past questions and free textbooks.** It was called PascoHub at first ([D-037](DECISIONS.md)).

PascoBooks is a web app where students share past exam questions ("pasco") from Ghanaian tertiary
schools. Students upload papers under a public nickname. Anyone can find a paper by picking a school,
then a course code, then a year and semester, and open it. Uploaders earn stars when other signed-in
students view and upvote their papers. A leaderboard shows the top uploaders.

Real names never appear in the app. People sign up with an email, which stays private, and a public
nickname.

## The problem

Past questions are the main way students prepare for exams, but they are scattered across WhatsApp
groups, photocopy shops and old seniors. They are hard to find for a given course and year, and the
people who share them get nothing back. PascoBooks puts them in one searchable place and gives
sharers visible credit (stars) without exposing who they are.

## Who uses it

| User | What they do |
| --- | --- |
| Guest (not signed in) | Searches, opens papers, sees profiles and the leaderboard |
| Student (signed in) | Everything a guest does, plus upload, upvote and report papers; their views count toward stars |
| Admin | Deletes any paper and restores hidden ones (through Prisma Studio; there is no admin screen) |

Full access rules: [03-roles-permissions.md](03-roles-permissions.md).

## How it works

1. A student signs up with an email, a password and a unique nickname.
2. They upload a paper: school, course code, course title, year, semester, exam type, and optionally
   level and lecturer, plus up to 10 photos or one PDF.
3. Another student searches: picks the school, then the course, then filters by year and semester.
4. They open the paper. Their view (once a day) and their upvote earn the uploader stars.
5. If 3 different students report a paper, it is hidden until an admin restores it.

## Scope for the 2-week build

1. Sign up and log in with email, password and a unique nickname.
2. Upload a paper with its details and up to 10 images or one PDF.
3. Search: school, then course code, then year and semester filters.
4. Paper page: page images or the PDF, uploader nickname, upvote button, report button.
5. Stars on each user's public profile.
6. One leaderboard of the top uploaders.
7. Reporting: after 3 reports from different users the paper is hidden.
8. The 318 GTEC-accredited tertiary schools, seeded from the supplied list.

Everything else is out of scope for now and listed in [CARRY-FORWARD.md](CARRY-FORWARD.md): money,
downvotes, fuzzy search, comments, email verification, a mobile app and more.

If time runs short, cut in this order: reporting, then the leaderboard. Upload, search, view and stars
on the profile always stay ([D-018](DECISIONS.md)).

## What success looks like

On demo day, on the live site, a classmate can sign up, upload a real paper from their phone, find it by
searching the school's short name (for example `knust`) and the course code, upvote someone else's paper,
and see the stars change on the profile and the leaderboard. At least 50 real papers from 3 to 5 schools
are already there.

## Limits we accept

- 2 weeks, 4 to 6 people writing code, everyone else on design, content and testing.
- Free hosting only. The API sleeps when idle, so the first request after a pause takes a while.
- No admin screen: Prisma Studio is the admin tool.
