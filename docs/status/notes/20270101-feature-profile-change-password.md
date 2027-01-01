# Change password on your own profile (2027-01-01)

Branch `feature/profile-change-password` · Issue: none (asked for by the lead) · Agent: Claude Code

- Your own profile has Change password: current, new (the sign-up rules) and confirm (FR-AUTH-10, D-050).
- New endpoint `POST /auth/change-password`, for signed-in people. It answers `204`.
- 5 wrong current passwords block changes on that account for 15 minutes, on any network, apart from logins.
- No migration, no new package, no new setting.

**Gotchas**
- Other devices stay logged in until their login expires (C-024).
- A wrong current password is a 401 `INVALID_CREDENTIALS`. Only `UNAUTHENTICATED` logs the app out.
- Mocks never store passwords, so there the old password still works after a change.
