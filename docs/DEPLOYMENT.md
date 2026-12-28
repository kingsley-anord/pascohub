# Deployment

How PascoHub runs on free hosting, every settings name, and how the lead releases. Real values
never go in the repo: they are set in each service's dashboard.

## Services

| Part | Service | Deploys from | Notes |
| --- | --- | --- | --- |
| Frontend | Vercel or Netlify | `main`, folder `client/` | A free subdomain is fine |
| API | Render (free web service) | `main`, folder `server/` | Sleeps when idle; the first request after a pause takes up to a minute |
| Database | Neon (free) | | A separate production project, owned by the lead |
| Files | Cloudinary (free) | | The lead's account, folder `prod` |

## First deploy (task B-13, day 8)

1. **Database.** Create a Neon project for production. Copy its pooled and direct connection strings.
2. **Files.** In the lead's Cloudinary account, turn on PDF delivery
   ([SETUP.md](SETUP.md#5-cloudinary-your-file-storage)) and use the folder `prod`.
3. **API on Render.** New, Web Service, connect the GitHub repo, then:

   | Field | Value |
   | --- | --- |
   | Branch | `main` |
   | Root directory | `server` |
   | Build command | `npm ci --include=dev && npm run build && npx prisma migrate deploy` (Prisma's commands are a dev package) |
   | Start command | `npm start` |
   | Health check path | `/api/health` |
   | Instance type | Free |

   Add the server settings below. Deploy, then open `https://<render-url>/api/health`.
4. **Seed once.** From your computer, with the production `DIRECT_URL` and `DATABASE_URL` in a temporary
   terminal session only (never in a file): `npx prisma db seed`. Check 318 schools in Prisma Studio.
5. **Frontend.**
   - **Vercel:** New Project, import the repo, root directory `client`, framework Vite.
   - **Netlify:** base directory `client`, build command `npm run build`, publish directory `client/dist`.

   Add the client settings below, then deploy.
6. **Direct links.** React Router needs every path to serve `index.html`, or opening `/papers/<id>` directly
   gives the host's 404 page. Add one file in task F-12:
   - Vercel: `client/vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }`
   - Netlify: `client/public/_redirects` with the line `/* /index.html 200`
7. **Connect them.** Set `CLIENT_ORIGIN` on Render to the frontend's URL (no trailing slash) and redeploy
   the API.
8. **Check** with the [smoke test](07-testing.md#smoke-test-for-the-demo).

## Settings names

Every name in `client/.env.example` and `server/.env.example`, and where its production value is set.
Adding a name: put it in the right `.env.example`, in this table, and in the PR's deploy steps.

| Name | App | Production value is set in | What it is |
| --- | --- | --- | --- |
| `VITE_USE_MOCKS` | client | Vercel or Netlify | Always `false` in production |
| `VITE_API_URL` | client | Vercel or Netlify | The Render URL followed by `/api` |
| `NODE_ENV` | server | Render | `production` |
| `PORT` | server | Render sets it | Don't set it on Render |
| `DATABASE_URL` | server | Render | Neon production, pooled |
| `DIRECT_URL` | server | Render | Neon production, direct (migrations) |
| `JWT_SECRET` | server | Render | A new long random string, different from every local one |
| `JWT_EXPIRES_IN` | server | Render | For example `7d` |
| `CLIENT_ORIGIN` | server | Render | The frontend URL, no trailing slash |
| `CLOUDINARY_CLOUD_NAME` | server | Render | From the lead's Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | server | Render | From the lead's Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | server | Render | From the lead's Cloudinary dashboard |
| `CLOUDINARY_FOLDER` | server | Render | `prod` |

Vite settings are read at build time: after changing one on Vercel or Netlify, redeploy the frontend.

## Release steps

Only the lead releases. A release makes `main` equal to `develop`, and both hosts deploy from `main`
([D-012](DECISIONS.md)).

1. Check `develop`: CI is green, the [smoke test](07-testing.md#smoke-test-for-the-demo) passes locally, and
   every deploy step is listed under [Next release](#next-release) below.
2. Do the steps marked "before deploy" (for example new settings on Render).
3. Fast-forward `main` and push it (the push guard and the `main` ruleset let only the lead do this):

   ```powershell
   git switch develop; git pull
   git switch main; git pull
   git merge --ff-only develop
   $env:ALLOW_PROTECTED_PUSH = "1"; git push origin main; Remove-Item Env:ALLOW_PROTECTED_PUSH
   git switch develop
   ```

   If `--ff-only` refuses, `main` has a commit that `develop` lacks: stop and fix that first.
4. Render runs the migrations and restarts; Vercel or Netlify rebuilds. Wait until both are done.
5. Do the steps marked "after deploy", then run the smoke test on the live site.
6. Move the items from "Next release" into a new release record below, with the date.

**Rollback.** Render and Vercel (or Netlify) can redeploy an earlier version from their dashboards. A
migration can't be undone that way, which is why migrations only add things.

## Next release

The lead copies each merged PR's deploy steps here, with the PR number. Keep adding until the release.

| PR | Step | When |
| --- | --- | --- |
| | Nothing yet. | |

## Release records

Newest first. Each record: the date, the PRs it included, and the steps that were run.

- None yet.
