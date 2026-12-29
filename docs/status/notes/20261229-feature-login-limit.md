# Fairer login limit (2026-12-29)

Branch `feature/login-limit` · Issue: none (asked for by the lead) · Agent: Claude Code

- 5 wrong passwords for one name from one network block that pair for 15 minutes; 30 block the network (D-048).
- Only wrong passwords count. Sign up has its own limit of 10. The message says how long to wait.
- Counting is in `server/src/lib/failureLimit.js`, in memory: no migration and no new package.

**Gotchas**
- A server restart clears the counts. More than one server on Render would need a shared store.
- D-047 and TC-56 are in the pull request for the tab name in the top bar (#45).
