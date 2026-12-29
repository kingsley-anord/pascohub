# Latest papers on Home (2026-12-29)

Branch `feature/home-latest-papers` · Issue: none (asked for by the lead) · Agent: Claude Code

- Home shows the 6 newest papers from every school. The Upload and Leaderboard cards are gone (D-029).
- `GET /papers` works without a school. With one it behaves as before, and an unknown school is still an error.
- `PaperCard` and `PaperList` take `showSchool`.

**Gotchas**
- No index was added: sorting every paper by date is fast at this size. If there are tens of thousands one day, add
  an index on `status` and `createdAt`.
- Home needs the new API. With an older one, only the "Latest papers" part shows an error.
- A message that appears when a text box loses focus moves the page, and the tap that caused it can miss. That is why
  Home gives `SchoolPicker` `isRequired={false}`.
