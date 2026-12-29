# Sign up, log in, the paper page and upload (2026-12-29)

Branch `feature/core-screens` · Issue: none (approved by the lead) · Agent: Claude Code

- F-06: sign up, log in, log out, and staying signed in after a reload. `RequireAuth` and `GuestOnly` now work.
- F-08: the paper page, with upvote, report, delete, and one view told to the API per opening.
- F-09: upload. Nothing is sent until "I'm allowed to share this paper." is ticked (FR-UPL-12).
- New shared pieces, in docs/COMPONENTS.md: `SelectField`, `showApiError`, `toLogin`.
- The mocks now answer like the API: hidden papers earn nothing, 20 uploads a day, length limits, same messages.

**Gotchas**
- An old login makes the person a guest where they are. Only a login that ends during use opens Log in.
- The role is inside the token, so someone made an admin must log out and in again.
- In zod, `z.custom` on a field stops the checks on the whole form. Use `z.any().refine` to show every message.
- On mocks, a reload forgets new accounts and papers, so the person is logged out.
