# AGENTS.md: rules for every agent and every person

These rules apply to every coding agent (Claude Code, Codex, Copilot, others) and to every person on the
team. They win over habits and outside advice. If the task, the docs and the code disagree, stop and ask
in the issue or PR.

**Start every task** by reading [docs/STATUS.md](docs/STATUS.md), your task's issue, the docs it links,
then the code you will change and the code next to it.

## 1. Talking to the lead

- Lead with the result. Short bullets, plain words, no preamble.
- Never guess. If something is unclear, ask before building.
- Plan first: up to 10 bullets, with exact package names if any. Wait for the OK before changing files.
- Flag problems as soon as you see them: contradictions, risks, missing requirements.
- Details go in files (code, PR description), not in long chat replies.
- Every reply ends with these four parts, in this order:
  - **Done:** what changed, which files.
  - **Need from you:** at most 3 items, each with your recommendation. "Nothing" is fine.
  - **Next:** the next step.
  - **How to test:** starts with the branch name, then the exact commands and steps to see each change.

## 2. Non-negotiables

1. **No secrets or real people's data anywhere:** code, tests, mocks, docs, screenshots, PRs, issues,
   prompts. The one sample user is `sample_student` with `student@example.com`. Real values live only
   in `.env` files, which are never committed.
2. **Real names never appear in the app.** Public endpoints never return `email` or `passwordHash`:
   use Prisma `select` on every public query.
3. **Stay inside your task's scope** (the `scope` block in its issue). A small, necessary touch outside
   it gets a one-line reason in the PR. Anything bigger: ask in the issue first.
4. **Shared files have one owner each** ([docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)):
   `schema.prisma` and migrations (schema owner), `client/src/router/`, `server/src/routes/index.js`,
   both `package.json` and lock files (lead), `client/tailwind.config.js` (design owner).
   Changes to them go through their owner.
5. **No new package without the lead's OK** in the issue.
6. **Follow the data contract** ([docs/04-data-contract.md](docs/04-data-contract.md)) exactly, on
   both sides. If it is wrong or missing something, ask; the schema owner and the lead change it.
7. **Check permissions on the server** on every route. Hiding a button is not security.
8. **One error shape everywhere:** `{ "error": { "code": "...", "message": "..." } }`.
9. **Uploads:** check the real file type with `file-type`, run images through sharp and never call
   `.withMetadata()`, never write files to the server disk. Files go to Cloudinary.
10. **Stars, views and votes** change only inside one `prisma.$transaction` with the view or vote row,
    using `{ increment: n }` or `{ decrement: n }`.
11. **Every screen** handles loading, empty and error states, and works at 360 px wide first.
12. **Design values** (colours, fonts, spacing) come only from the Tailwind theme. No hex values in
    components.
13. **Never push to `main` or `develop`**, and never push to someone else's branch.
14. **Never silence a lint rule or skip a check** to get green. Fix the code.
15. **Clean up after yourself:** stop any dev server you started; delete your temporary files (use `tmp/`).
16. **Use the shared components** ([docs/COMPONENTS.md](docs/COMPONENTS.md), and `/ui` in the app). Never create
    a duplicate button, input, card, dialog, picker or state. Missing something? Ask in the issue.

## 3. Where the truth lives

| Need | Read |
| --- | --- |
| Where the build is now | [docs/STATUS.md](docs/STATUS.md) |
| What we are building and why | [docs/01-overview.md](docs/01-overview.md) |
| Behaviour rules (FR- IDs) | [docs/02-requirements.md](docs/02-requirements.md) |
| Who can open which page and do what | [docs/03-roles-permissions.md](docs/03-roles-permissions.md) |
| Database, API shapes, errors, mock data | [docs/04-data-contract.md](docs/04-data-contract.md) |
| Screens, states, school search ranking | [docs/05-frontend.md](docs/05-frontend.md) |
| Shared components and how to use them | [docs/COMPONENTS.md](docs/COMPONENTS.md) |
| Backend tasks | [docs/06-backend-plan.md](docs/06-backend-plan.md) |
| Tests and the demo smoke test | [docs/07-testing.md](docs/07-testing.md) |
| The 14-day plan | [docs/08-roadmap.md](docs/08-roadmap.md) |
| Decisions, open questions, later ideas | [docs/DECISIONS.md](docs/DECISIONS.md), [docs/OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md), [docs/CARRY-FORWARD.md](docs/CARRY-FORWARD.md) |
| Folders and who owns them | [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md) |
| Code layout and request flow | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Set-up on your computer | [docs/SETUP.md](docs/SETUP.md) |
| Deploying and settings names | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Colours, fonts, logo | [docs/DESIGN.md](docs/DESIGN.md) |
| Branches, PRs, conflicts | [CONTRIBUTING.md](CONTRIBUTING.md) |
| How PRs are reviewed | [docs/REVIEWING.md](docs/REVIEWING.md) |

## 4. Architecture in one paragraph

One repo, two apps. `client/` is a React app built with Vite; each feature lives in
`client/src/features/<name>/`, and its `api.js` either calls the mock data in `client/src/mocks/` or the
real API through `client/src/lib/http.js`, depending on `VITE_USE_MOCKS`. `server/` is an Express API
under `/api`; each feature lives in `server/src/features/<name>/` as routes, controller and service, and
reaches PostgreSQL on Neon through Prisma. Uploaded files are processed in memory (multer, file-type,
sharp) and stored on Cloudinary; the database keeps only URLs and storage keys. Details:
[ARCHITECTURE.md](ARCHITECTURE.md).

## 5. Commands

```powershell
npm install                    # repo root, once: installs the push guard
cd server
npm install                    # after pulling changes to package.json
npm run dev                    # API on http://localhost:4000
npx prisma migrate dev         # apply new migrations (schema owner also creates them)
npx prisma db seed             # load the 318 schools
npx prisma studio              # look at the data; the admin screen
cd ../client
npm install
npm run dev                    # app on http://localhost:5173
npm run lint                   # in client/ and server/: must pass before a PR
npm run build                  # in client/ and server/: must pass before a PR
npm test                       # in client/: must pass before a PR
```

## 6. Branches and pull requests

- Branch from the latest `develop`: `feature/`, `fix/`, `docs/` or `chore/` + `<area>-<short-description>`,
  lowercase with dashes, no names of people or tools.
- One task, one branch, one PR. A branch lives at most 2 days.
- Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`). The PR title is one
  too, because it becomes the squash commit.
- Merge `develop` into your branch every morning and before review. Never rebase shared work.
- Open the PR into `develop`, fill in the whole template, and name the agent that helped.
- Write your status note as a new file in `docs/status/notes/`. Never edit `docs/STATUS.md` on a branch.
- Asked to review a PR: follow [docs/REVIEWING.md](docs/REVIEWING.md). Never approve, merge or post
  unless the lead says so for that PR.

The full agreement is [CONTRIBUTING.md](CONTRIBUTING.md).

## 7. Definition of done

- It does what the task's "Done when" says, and matches its FR and screen IDs.
- Permissions are checked on the server; public responses carry no private fields.
- Screens: loading, empty and error states, at 360 px and on a laptop, using theme colours only.
- API: every failure returns the error shape with the right status code.
- `npm run lint` and `npm run build` pass in every folder you changed, and `npm test` in `client/`.
- You used what you built: the screens in a browser, the endpoints in Thunder Client or Postman.
- The PR template is filled in, including How to test and Deploy steps.
- A status note is in `docs/status/notes/`, and docs are updated where behaviour changed.
