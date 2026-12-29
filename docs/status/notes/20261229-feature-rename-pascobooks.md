# The app is now called PascoBooks (2026-12-29)

Branch `feature/rename-pascobooks` · Issue: none (asked for by the lead) · Agent: Claude Code

- Every name people see says PascoBooks, with the tagline "Past questions and free textbooks." (D-037).
- `logo.svg` has the new name. The icon is the same.
- The API had no message with the name in it, so the server is unchanged.
- For the lead: STATUS.md still says the product name is PascoHub.

**Gotchas**
- `pascohub` in lowercase stays on purpose: the repository, `pascohub.vercel.app`, package names and the storage keys
  `pascohub_token` and `pascohub_browsing`. Changing a key signs everyone out. A test guards both keys.
- Phones update the name under an installed app's icon by themselves, days later. iPhones only do it after installing again.
- Older decisions and notes keep the old name: they are history.
