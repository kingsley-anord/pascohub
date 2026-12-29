# Free textbooks page (2026-12-29)

Branch `feature/free-textbooks` · Issue: none (asked for by the lead) · Agent: Claude Code

- New public page `/books`: free, legal textbook libraries by subject (D-036). A small card on Home opens it.
- Everything on it comes from `client/src/features/books/libraries.js`: add a library or a subject there.
- No server, database, setting or package changes.

**Gotchas**
- The links were checked against a search engine's results, not opened: do TC-40 once before the release.
- DOAB has only its homepage, because no page for one subject could be confirmed.
- A test refuses links to another website than the library's own, and links to files.
