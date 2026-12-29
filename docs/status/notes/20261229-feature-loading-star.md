# Loading star (2026-12-29)

Branch `feature/loading-star` · Issue: none (asked for by the lead) · Agent: Claude Code

- One loading animation, `LoadingStar`: the logo's star over a rainbow line (D-042).
- It shows on Upload (making photos ready, sending), on a paper (details, each photo, the PDF) and in search results.
- Uploads now also show the percentage as text.

**Gotchas**
- Give it a `message` only while loading, and leave it on the page: screen readers miss a live region that is new.
- A PDF frame can't report a failure in every browser, so its star goes after 30 seconds at the latest.
