<!-- CONTRIBUTING.md, "Pull requests". Fill in every section; write "None" where nothing applies.
     The PR title must be a Conventional Commit (feat: ..., fix: ...), because it becomes the squash commit. -->

## What
<!-- One or two sentences: what changes for the people who use the app. -->

## Task
<!-- Closes #<issue>. Requirement or screen IDs, e.g. FR-UPL-03, S-04. -->

## How to test
<!-- Exact steps a reviewer can follow: branch, commands, URL, who to sign in as, what to do, what to see.
     Cover each state you changed (loading, empty, error, full) on a phone width and a laptop width. -->

## Checks I ran
<!-- Paste the last lines of each. -->
- `client`: `npm run lint` / `npm run build`:
- `server`: `npm run lint` / `npm run build`:
- Other (tests, Thunder Client requests):

## Deploy steps
<!-- What production needs: new settings (names, never values), migrations (file names), one-off commands.
     The lead copies this into docs/DEPLOYMENT.md, "Next release". -->

## Conflicts resolved
<!-- File, what you kept and the requirement that decided it. -->

## Agent
<!-- Which AI agent helped, if any, or "None". -->

## Checklist
- [ ] Targets `develop`, and today's `develop` is merged in
- [ ] Only this task's work; anything outside its scope has a one-line reason above
- [ ] Shared files (schema, router, routes index, package files, Tailwind config) changed only by their owner
- [ ] No new package without the lead's OK in the issue
- [ ] No secrets, keys or real people's data (code, mocks, screenshots, this text)
- [ ] Loading, empty and error states; works at 360 px and on a laptop
- [ ] Status note added in `docs/status/notes/` (never edited `docs/STATUS.md`)
