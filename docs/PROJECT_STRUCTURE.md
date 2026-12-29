# Project structure

The folder tree, the team, and who owns what. The code inside each folder is explained in
[ARCHITECTURE.md](../ARCHITECTURE.md). Folders marked "(task)" don't exist yet; the task named creates them.

## Folder tree

```text
.github/
  CODEOWNERS                    code owners (lead)
  pull_request_template.md
  ISSUE_TEMPLATE/task.md
  workflows/ci.yml              lint and build on every PR into develop
.githooks/pre-push              push guard (installed by npm install at the root)
scripts/install-git-hooks.mjs
package.json                    repo tools only: installs the push guard
AGENTS.md  CLAUDE.md  CONTRIBUTING.md  ARCHITECTURE.md  README.md
docs/                           everything that isn't code (docs/README.md)
client/
  .env.example
  index.html                    (F-01)
  vite.config.js                (F-01)
  pwa.config.js                 the installable app: name, icons, what is kept on the phone (F-13)
  theme-tags.js                 light or dark before the first paint, status bar colours
  vercel.json                   opens the app on every path (B-13)
  tailwind.config.js            design tokens (DS-05)
  package.json, package-lock.json   (F-01)
  public/                       logo, favicon, placeholder images for mocks
    school-logos/               schools' logos, by slug; its README has the file names
  src/
    main.jsx                    (F-01)
    index.css                   Tailwind entry
    router/                     every route (F-01, then one line per screen)
    lib/                        config.js, http.js, auth token helpers (F-01, F-02)
    components/                 shared UI, see COMPONENTS.md (F-03)
      ui/                       shadcn/ui basics: button, input, dialog and so on
    mocks/                      shared mock data and the in-memory store (F-02)
    features/
      home/                     home page (F-05)
      welcome/                  welcome screen, shown to guests in place of Home
      notFound/                 not found page (F-03)
      uiPreview/                the /ui preview of every shared component
      auth/                     sign up, log in, signed-in state (F-06)
      schools/                  school picker, course autocomplete (F-04)
      search/                   search results (F-07)
      papers/                   paper page, view, vote, report, delete (F-08)
      upload/                   upload form (F-09)
      profile/                  profile page (F-10)
      leaderboard/              leaderboard (F-11)
server/
  .env.example
  package.json, package-lock.json   (B-01)
  prisma/
    schema.prisma               (B-02)
    schoolRows.js               acronyms, aliases and slugs for the seed (B-03)
    migrations/                 (B-02 and later)
    seed.js                     (B-03)
    data/schools.json           (B-03)
    data/school-aliases.json    extra aliases, merged at seed time
    scripts/                    one-off scripts such as the CSV converter (B-03)
  scripts/make-icons.mjs        makes the app's PNG icons and favicon.ico from icon.svg (F-13)
  scripts/live-check.mjs        checks the API on your own Neon and Cloudinary (B-09 to B-12)
  src/
    index.js  app.js            (B-01)
    config/env.js               (B-01)
    routes/index.js             mounts every feature (B-01, then one line per feature)
    middleware/                 auth, rate limits, upload, errors (B-01, B-05, B-06)
    lib/                        prisma, cloudinary, AppError (B-01, B-02, B-06)
    features/
      auth/  schools/  papers/  upload/  stars/  reports/  users/  leaderboard/
```

Each server feature folder holds `<name>.routes.js`, `<name>.controller.js` and `<name>.service.js`.
Each client feature folder holds its pages, its components, `api.js` and `mock.js`.

## Who owns what

Most folders belong to whoever has the task. These shared paths have one owner each; changes go through
them ([CONTRIBUTING.md](../CONTRIBUTING.md#3-while-you-work)).

| Path | Owner | Why it's shared |
| --- | --- | --- |
| `server/prisma/` (schema, migrations, seed, data) | schema owner | Two people changing the schema at once breaks migrations |
| `client/src/router/` | lead | Every screen adds a route |
| `server/src/routes/index.js` | lead | Every feature adds a line |
| `client/package.json`, `server/package.json` and their lock files | lead | Lock files clash easily; new packages need the lead's OK |
| `client/tailwind.config.js` | design owner | The single source of truth for colours and fonts |
| `.github/`, `AGENTS.md`, `docs/DECISIONS.md` | lead | Repo rules and decisions |
| `docs/STATUS.md` | lead | Updated after merges from the branch notes |
| `docs/04-data-contract.md` | schema owner and lead | Both sides build to it |
| `client/src/features/<name>/`, `server/src/features/<name>/` | the person with the task | One feature, one folder |

## The team

Nicknames and GitHub handles only: no real names, phone numbers or emails in the repo.

| Nickname | Role | GitHub | Owns |
| --- | --- | --- | --- |
| KingBruzz | Lead (repo owner) | `@kingsley-anord` | Reviews and merges, releases, the shared files above |
| KingBruzz | Schema owner | `@kingsley-anord` | `server/prisma/` |
| KingBruzz | Design | `@kingsley-anord` | Name, logo, `client/tailwind.config.js` |

Roles from the brief: lead (1), schema owner (1), backend (2), frontend (2 to 3), design (1), and content and
testing (everyone else). Every task is its own issue with one assignee, so if someone stops showing up only
their task stalls, and anyone can pick it up.
