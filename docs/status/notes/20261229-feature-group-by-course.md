# A school's papers by course (2026-12-29)

Branch `feature/group-by-course` · Issue: none (asked for by the lead) · Agent: Claude Code

- One school's results have a heading for each course, codes in order, newest year first (D-046).
- `GET /papers` with a `school` sorts that way itself, before paging. The answer has the same shape, and there is no migration.

**Gotchas**
- Deploy the server first or together with the client: with the old order, one course can get more than one heading.
