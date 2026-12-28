# Contributing

This is the agreement for everyone who changes the code: people and their AI agents alike. Read it once
fully; after that, the PR template reminds you of the steps.

**The lead** (`@kingsley-anord`) writes the task issues, reviews and merges every pull request, and is the
only person who releases to `main`.

## 1. Before you start

1. **Set up your computer:** [docs/SETUP.md](docs/SETUP.md).
2. **Read the rules:** [AGENTS.md](AGENTS.md). It is written for agents but applies to people too.
3. **Read your task:** a GitHub issue made from the task template. It names the target branch, the
   branch to create, the paths you may change (its `scope` block) and when it is done. If anything is
   unclear or looks wrong, ask in the issue before you build.

## 2. Branches

```text
main      releases only. The lead updates it from develop. Nobody pushes or merges into it.
develop   where reviewed work comes together. Every pull request goes here.
  feature/upload-image-processing     your branch: one task, one pull request
```

**Naming:** `<type>/<area>-<short-description>`, lowercase with dashes, no names of people or tools.

| Type | For |
| --- | --- |
| `feature/` | new behaviour |
| `fix/` | a bug |
| `docs/` | documentation only |
| `chore/` | tooling, packages, config, clean-ups |

Examples: `feature/search-school-picker`, `fix/upload-heic-message`, `docs/setup-neon-urls`.

**Start from the latest `develop`:**
```powershell
git switch develop
git pull
git switch -c feature/search-school-picker
```

- **One task, one branch, one pull request.** Something else you noticed goes in a new issue.
- **A branch lives at most 2 days.** If a task needs longer, ask the lead to split it.
- **Never push to `main` or `develop`.** The push guard refuses it. Push your own branch:
  `git push -u origin HEAD`.
- **A merged branch is finished.** GitHub deletes it; delete your local copy and start the next task
  from a fresh `develop`: `git switch develop; git pull; git branch -d <old-branch>`.

### Staying up to date

Every morning, and always before you open or update a pull request:
```powershell
git fetch origin
git merge origin/develop
```
Use merge, never rebase, so history that others already have is never rewritten. Conflicts: section 6.

### A PR that depends on another

Open it as a **draft** that says "Depends on #N", still targeting `develop`. When #N is merged, merge
`develop` into your branch and mark yours ready for review. Never point a PR at another feature branch.

## 3. While you work

- **Do only your task.** Need to touch something outside its scope? A small, necessary touch is fine
  with a one-line reason in the PR. Anything bigger: ask in the issue first.
- **Every feature lives in its own folder** (`client/src/features/<name>/`, `server/src/features/<name>/`),
  so people rarely edit the same file.
- **Shared files go through their owner:**

  | File | Owner |
  | --- | --- |
  | `server/prisma/schema.prisma`, `server/prisma/migrations/`, `server/prisma/seed.js` | schema owner |
  | `client/src/router/` | lead |
  | `server/src/routes/index.js` | lead |
  | `client/package.json`, `server/package.json` and their lock files | lead |
  | `client/tailwind.config.js` | design owner |

  Ask the owner in your issue. Usually they add the one line you need (a route, a field) in their own
  small PR, which merges first.
- **Commits:** small, one logical step each, with [Conventional Commit](https://www.conventionalcommits.org/)
  messages: `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`, `refactor: ...`, `test: ...`.
- **Packages:** a new package needs the lead's OK in the issue first.
- **Migrations:** only the schema owner creates them. Never edit a migration that is already on `develop`.
- **Settings:** a new environment name goes into the right `.env.example` (no real value, a one-line
  comment), into [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and into the PR's deploy steps.
- **Data:** your own local database and Cloudinary folder; made-up people only.
- **Status:** write a short note as a new file, `docs/status/notes/<yyyymmdd>-<branch-name>.md`
  ([format](docs/status/notes/README.md)). Never edit `docs/STATUS.md` on a branch.
- **AI agents** follow [AGENTS.md](AGENTS.md). You are responsible for what your agent writes. Name the
  agent in your PR.

## 4. Pull requests

**Before you open one:**
1. Merge today's `develop` in (section 2).
2. `npm run lint` and `npm run build` pass in every folder you changed, and `npm test` in `client/`.
3. You used what you built: the screens in every state (loading, empty, error, full) at phone and laptop
   widths, or the endpoints in Thunder Client or Postman.

**Open it** against `develop`, never `main`. Open it as a **draft** while you are still working, and mark
it **Ready for review** when the list above is done.
- **Title:** a Conventional Commit, for example `feat: add school picker to the home screen`. It becomes the
  commit on `develop`.
- **Template:** fill in every section: what, the task, how to test, the checks you ran, deploy steps,
  conflicts and the agent.

**After review:** fix things on the same branch and push; the PR updates itself. Reply to each comment
(done, or why not).

**CI** runs lint and build for the client and the server on every PR. It must be green.

## 5. Review and merging

The lead reviews every PR ([docs/REVIEWING.md](docs/REVIEWING.md)). Code owners also approve changes to
their files ([.github/CODEOWNERS](.github/CODEOWNERS)). A PR needs 1 approval and every comment thread
resolved.

- **Two review rounds, then we finish it.** A PR gets at most two rounds of requested changes. After
  that, the lead (or someone the lead asks) finishes it on a new branch from your latest commit and
  closes yours with "Finished in #M, thanks".
- **Your credit stays.** Your commits stay in the history, and the squash commit carries a
  `Co-authored-by:` line for every person who wrote part of it.
- **Nobody pushes to another person's branch.**
- **Squash merge only,** into `develop`. One commit per task, titled with the PR title.
- **Docs PRs merge before code PRs.** Then the code branch merges `develop` before it is reviewed.
- **Rules freeze for open PRs.** Your PR is judged by the rules as they were when you opened it, except
  for security, private data and anything that breaks the build.
- **Releases** are the lead's job: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), "Release steps".

## 6. Conflicts

They happen and they are nobody's fault. To keep them rare:
- small PRs, merged often; `develop` merged in every morning;
- don't reformat or reorder code you are not changing;
- keep changes to shared files to the smallest possible edit;
- deploy steps go in the PR description, not straight into `docs/DEPLOYMENT.md`;
- status goes in your own note file, never in `docs/STATUS.md`.

When you merge `develop` and get a conflict:
- **Decide by the requirement, never by "mine wins" or "theirs wins".** Read the FR or screen it
  belongs to. Keep both sides' intent, and never delete the other side's tests.
- **Lock files:** take `develop`'s version, reinstall, commit the result:
  ```powershell
  git checkout --theirs package-lock.json
  npm install
  git add package-lock.json
  ```
  Run this in the folder (`client/` or `server/`) that has the conflict.
- **Schema or migrations:** stop and ask the schema owner.
- **Other shared files:** stop and ask their owner.
- Say in the PR which files conflicted and what you kept.

## 7. Never

- Push to `main` or `develop`, or to someone else's branch.
- Commit `.env` files, passwords, keys, tokens or real people's data, anywhere: code, mocks, docs,
  screenshots, PRs, issues, chats with AI tools.
- Edit a migration that is already on `develop`, or create one if you are not the schema owner.
- Add a package without the lead's OK.
- Change a shared file you don't own without its owner.
- Rebase a branch that others have pulled.
