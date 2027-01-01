# Faint background pattern (2027-01-01)

Branch `feature/background-pattern` · Issue: none (asked for by the lead) · Agent: Claude Code

- Every page has very faint papers, books and stars behind it, in light and dark mode (D-051). They don't move.
- The drawings are ours: `client/src/components/pagePattern.svg`. No new package, no extra download.

**Gotchas**
- The drawings must be lighter than the page. In blue, error text on the light page fell below 4.5:1.
- The shares in `page-pattern` (index.css) and in `colours.test.js` must match.
