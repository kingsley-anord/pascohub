# Set-up

Everything you need to run PascoBooks on your own computer, step by step. Commands are for Windows
PowerShell; they also work in a macOS or Linux terminal unless noted. If something fails, check
[Problems and fixes](#problems-and-fixes) first.

Frontend people only need steps 1 to 3 and 7 to 9 until day 8: the screens run on mock data.

## 1. Install the tools (once)

| Tool | Get it | Check |
| --- | --- | --- |
| Git | `winget install Git.Git` or git-scm.com | `git --version` |
| Node.js LTS (24, or 22) | `winget install OpenJS.NodeJS.LTS` or nodejs.org | `node -v` and `npm -v` |
| VS Code | code.visualstudio.com | |

VS Code extensions: ESLint, Tailwind CSS IntelliSense, Prisma, and Thunder Client (to call the API).

Set your Git name, and keep your real email out of the public history by using GitHub's private "noreply"
address (GitHub, Settings, Emails, "Keep my email addresses private"):

```powershell
git config --global user.name "your-nickname"
git config --global user.email "<the noreply address GitHub shows you>"
```

## 2. Create your free accounts

| Account | Who needs it | Used for |
| --- | --- | --- |
| GitHub | everyone | the code, issues, pull requests |
| Neon (neon.tech) | schema owner, backend; frontend from day 8 | your own development database |
| Cloudinary (cloudinary.com) | backend; frontend from day 8 | your own development file storage |

Each person uses their **own** Neon and Cloudinary accounts for local work, so nobody shares secrets or
wipes someone else's data. The lead owns the production accounts ([DEPLOYMENT.md](DEPLOYMENT.md)).

## 3. Get the code

Accept the GitHub invitation from the lead first (check your email or github.com/notifications).

```powershell
cd $HOME\Documents          # any folder you like
git clone https://github.com/kingsley-anord/pascohub.git
cd pascohub
npm install                 # once: installs the push guard (no packages are downloaded)
```

You should see "Push guard installed". It stops you pushing to `main` or `develop` by mistake.

## 4. Neon: your database

1. In Neon, create a project (any name; pick the region closest to Ghana, for example Europe).
2. Open **Connect** on the project dashboard and copy two connection strings:
   - with **connection pooling on**: the host name contains `-pooler`. This is `DATABASE_URL`.
   - with **connection pooling off**: this is `DIRECT_URL` (migrations need a direct connection).
3. Keep both for step 6. Never paste them into chats, issues or code.

## 5. Cloudinary: your file storage

1. In Cloudinary, open the dashboard and copy the **cloud name**, **API key** and **API secret**.
2. Open **Settings**, then **Security**, and turn on delivery of **PDF and ZIP files**. Free accounts block
   it by default, and uploaded PDFs would not open. On the same page, leave **Strict transformations** off (it is by
   default), or the pictures of a PDF's first page would not load.
3. Pick a folder name for your uploads: `dev-yournickname`.

## 6. Server settings

```powershell
Copy-Item server\.env.example server\.env
```

Open `server/.env` and fill in each line, following the comments in the file. For `JWT_SECRET`, generate a
long random string:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Local values: `NODE_ENV=development`, `PORT=4000`, `JWT_EXPIRES_IN=7d`,
`CLIENT_ORIGIN=http://localhost:5173`.

## 7. Client settings

```powershell
Copy-Item client\.env.example client\.env
```

Set `VITE_USE_MOCKS=true` (days 1 to 7) and `VITE_API_URL=http://localhost:4000/api`. From day 8, set
`VITE_USE_MOCKS=false` to use your local API. Restart `npm run dev` after any change to this file.

## 8. Install and run

The client and server apps are created in tasks F-01 and B-01. Whoever runs those tasks: the folders already
hold a `.env.example`, so when `npm create vite@latest client` asks about the non-empty folder, choose
**Ignore files and continue**.

Once they exist, use two terminals:

```powershell
# terminal 1: the API
cd server
npm install
npm run build               # creates the Prisma client; again after every schema change
npx prisma migrate dev      # creates or updates the tables in your Neon database
npx prisma db seed          # loads the 318 schools
npm run dev                 # http://localhost:4000/api/health shows { "ok": true }
```

```powershell
# terminal 2: the app
cd client
npm install
npm run dev                 # open http://localhost:5173
```

Frontend people on mocks only need terminal 2.

## 9. Check it works

- Open http://localhost:5173 and type `knust` in the school picker: KNUST is first.
- Backend: `npx prisma studio` opens the data in your browser; `School` has 318 rows.
- Before every pull request: `npm run lint` and `npm run build` in each folder you changed.

## 10. Every day

```powershell
git switch develop
git pull
git switch <your-branch>
git merge develop
```

- If `develop` brought a new migration: `cd server; npx prisma migrate dev; npm run build`.
- If `develop` changed a `package.json`: run `npm install` in that folder.

## Converting the school list

The schema owner does this once, in task B-03. The source is `seed-data/gtec-schools.xlsx` from the handoff
package (the lead shares it; it is not committed). Only the school names and categories are needed: they
fill the school pickers.

1. Open the file in Excel or Google Sheets and go to the sheet **All Institutions** (318 rows).
2. Save that sheet as CSV: in Excel, **File**, **Save As**, **CSV UTF-8**; in Google Sheets, **File**,
   **Download**, **Comma-separated values**. Save it as `server/prisma/data/schools.csv` (Git ignores it).
3. Convert it to `server/prisma/data/schools.json` with a one-off script,
   `server/prisma/scripts/csv-to-schools.js`. Some names contain commas
   ("University of Education, Winneba"), so the script must use a real CSV parser, for example the
   `csv-parse` package as a dev dependency (ask the lead in the issue).
4. Each entry is `{ "name", "shortName", "category" }`: **Institution Name** becomes `name`, **Category**
   becomes `category`, and `shortName` is the text in a trailing `(ABC)` or `null`. All other columns are
   dropped ([04-data-contract.md](04-data-contract.md#seeding-schools)).
5. Check: 318 entries, no empty names, names with commas intact. Commit `schools.json` and the script;
   delete the CSV.

## GitHub settings for the lead

**Visibility first.** On GitHub Free, rulesets and required code-owner reviews are only enforced on
**public** repositories. Either make the repo public, or create it in a GitHub organization with education
benefits (GitHub Team) and keep it private. Before going public, check that no `.env` file or real value
was ever committed.

**General** (Settings, General):

| Setting | Value |
| --- | --- |
| Default branch | `develop` |
| Allow merge commits | Off |
| Allow squash merging | On, default message "Pull request title and commit details" |
| Allow rebase merging | Off |
| Always suggest updating pull request branches | On |
| Automatically delete head branches | On |

**Collaborators** (Settings, Collaborators): add everyone who codes with the **Write** role. The lead keeps
**Admin**.

**Rulesets** (Settings, Rules, Rulesets, New branch ruleset). Make two, with these rules:

| Setting | Ruleset `develop` | Ruleset `main` |
| --- | --- | --- |
| Enforcement | Active | Active |
| Target branches | `develop` | `main` |
| Bypass list | Repository admin, "For pull requests only" | Repository admin, "Always allow" |
| Restrict deletions | On | On |
| Block force pushes | On | On |
| Require a pull request before merging | On | On |
| Required approvals | 1 | 1 |
| Dismiss stale approvals when new commits are pushed | On | On |
| Require review from Code Owners | On | On |
| Require conversation resolution before merging | On | On |
| Allowed merge methods | Squash | Squash |

Why the bypass entries:
- On `develop`, the lead can merge their own PRs (GitHub never lets you approve your own), but still can't
  push to it.
- On `main`, the lead's release is a fast-forward push from `develop` ([D-012](DECISIONS.md)), because a
  squash merge into `main` would make the two branches drift apart.

**Later (from day 3, once the client and server exist):** in the `develop` ruleset, turn on "Require status
checks to pass" and add the check **Lint and build** from [CI](../.github/workflows/ci.yml).

**Labels:** `task`, `backend`, `frontend`, `design`, `content`, `docs`, `blocked`.

## Problems and fixes

| Problem | Fix |
| --- | --- |
| `Push refused: develop only changes through a pull request` | Good: the push guard. Push your branch: `git push -u origin HEAD`. |
| `@prisma/client did not initialize yet` | Run `npm run build` in `server/`. |
| Prisma can't reach the database | Check both URLs in `server/.env`; copy them again from Neon if unsure (they include `sslmode=require`). Migrations use `DIRECT_URL`. |
| `prisma migrate dev` wants to reset the database | Your database has drifted. On your own dev database it's safe to accept. Never run it against production. |
| The browser says CORS error | `CLIENT_ORIGIN` in `server/.env` must be exactly `http://localhost:5173`. Restart the API. |
| A `VITE_` setting has no effect | Restart `npm run dev`; Vite reads `.env` only at start. Names must start with `VITE_`. |
| Uploaded PDFs don't open (401) | Turn on PDF delivery in Cloudinary (step 5). |
| iPhone photos are refused | They are HEIC, and only Safari can read those. Upload from the iPhone itself, or on the iPhone: Settings, Camera, Formats, Most Compatible. Or send a screenshot. |
| Port 4000 or 5173 already in use | Stop the other terminal running it, or change `PORT` in `server/.env`. |
| Every file shows as changed | Line endings. Run `git add --renormalize .` and check `git status`; ask the lead before committing. |

## Safety, always

- `.env` files never leave your computer. Share secrets only in person or in a private message, never in
  the repo, issues or group chats.
- Use your own development database and Cloudinary folder. Only the lead touches production.
- Test with made-up people only: `sample_student` and `student@example.com`.
