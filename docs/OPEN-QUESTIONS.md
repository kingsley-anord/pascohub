# Open questions

Things the docs don't settle yet. Each has a recommendation, who decides and when it is needed. Until a
question closes, build to its recommendation and mark the code `// TODO(Q-xxx)`.

When one is settled, the answer goes into [DECISIONS.md](DECISIONS.md) and the row's status becomes
`Closed: D-xxx`. **Rows are never deleted**, so nobody has to guess later whether something was answered.

| ID | Question | Why it matters | Recommendation | Who decides | Needed by | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Q-001 | What is the product called? Ideas: Pasco, PascoHub, MyPasco, Pasco GH. | The name goes on the logo, the site title and the slides. | Closed: the product name is PascoHub (D-010). Renamed PascoBooks later (D-037). | lead | Day 2 | Closed |
| Q-002 | How many stars is a counted view worth? The brief fixes an upvote at 5 but doesn't say for views. | The stars arithmetic and the hide rule depend on it. | 1 star per counted view. | lead | Day 2 | Closed: D-015 |
| Q-003 | Can uploaders upvote or report their own paper? | Self-votes would let people farm their own stars. | No for both: the button is hidden, and the server answers `OWN_PAPER`. | lead | Day 2 | Closed: D-016 (voting), D-019 (reporting) |
| Q-004 | How is a hidden paper restored? Setting `status` back in Prisma Studio doesn't give the stars back or clear the reports, so one more report hides it again. | A restored paper would lose its stars and come back hidden. | A small script, `npm run paper:restore -- <paperId>`, that in one transaction sets `ACTIVE`, adds the stars back, deletes the paper's reports and sets `reportCount` to 0. Prisma Studio stays for looking. | lead | Day 7 | Closed: D-017 |
| Q-005 | What does the leaderboard school filter rank? Users don't belong to a school. | Without an answer the filter can't be built. | Rank uploaders by the stars their active papers from that school earned (views plus 5 x votes), worked out from the papers. Without a filter, use `User.stars`. This is the first feature to cut. | lead | Day 6 | Closed: D-018 |
| Q-006 | When an uploader deletes their own paper, do its stars come off? | Otherwise stars stay after the paper is gone. | Yes, the same way as hiding. | lead | Day 6 | Closed: D-027 |
| Q-007 | Nickname rules: which characters, how long, and are `Kofi` and `kofi` the same? | It sets the database rule; the database compares case. | 3 to 20 characters: lowercase letters, digits and underscores, stored lowercase. Block a few words: `admin`, `api`, `support`, `moderator`. | lead and schema owner | Day 2 | Closed: D-024 |
| Q-008 | Report reasons: free text or a fixed list? | A list is easier to act on and harder to abuse. | A fixed list stored as a code (`WRONG_DETAILS`, `UNREADABLE`, `NOT_A_PAST_QUESTION`, `PERSONAL_DATA`, `OFFENSIVE`, `OTHER`) plus an optional note of up to 200 characters. | lead | Day 6 | Closed: D-028 |
| Q-009 | Which Tailwind version? The brief names `client/tailwind.config.js`; Tailwind version 4 keeps its theme in CSS by default. | It decides where the design tokens live. | Use version 4 and keep the tokens in `client/tailwind.config.js`, loaded from the main CSS file with `@config` ([DESIGN.md](DESIGN.md#tokens-in-the-tailwind-config)). | design owner and lead | Day 1 | Closed: D-021 |
| Q-010 | What may be uploaded? Some papers carry students' names, index numbers or answers, and schools may object to sharing. | Real people's data must not end up in the app. | Question papers only. The upload screen asks people to cover names and index numbers; `PERSONAL_DATA` is a report reason; the lead removes anything a school asks to take down. | lead | Day 5 | Open |
| Q-011 | Which Prisma version? Recent major versions changed how the database connection is set up, and many tutorials show the older way. | Following the wrong guide wastes a day. | The schema owner pins one major version in B-02, follows that version's Neon guide (pooled URL for the app, direct URL for migrations) and records the version here. | schema owner | Day 2 | Closed: D-025 |
| Q-012 | Where does the client keep the login token? | `localStorage` is simple but readable by injected scripts; a cookie is safer but needs extra set-up across two domains. | `localStorage` for the 2-week build; revisit after the demo ([C-018](CARRY-FORWARD.md)). | lead | Day 4 | Open |
