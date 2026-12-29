# A simpler upload form (2026-12-29)

Branch `feature/simpler-upload` · Issue: none (asked for by the lead) · Agent: Claude Code

- The lecturer field is gone, also from paper pages and the API. The column and its data stay (D-038).
- Levels 100 to 400 only, checked on the server too. Older papers show the level they have.
- Any course code can be typed and added with a title. It counts even when the person doesn't tap the suggestion.
- The school field shows 20 well-known schools on tap, then every match from the first letters of a name or short name.

**Gotchas**
- To change the 20 schools, edit `features/schools/wellKnownSchools.js`. A server test checks them against the real list.
- `Combobox` has no arrow any more, so the course field has none either.
- School matches are no longer cut at 8: the list scrolls.
- Course title is always on the form. If it came and went, fast taps on the fields below it missed.
