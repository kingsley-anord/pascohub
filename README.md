# PascoBooks

**Past questions and free textbooks.**

PascoBooks is a web app for sharing past exam questions ("pasco") from Ghanaian tertiary schools, with links to free
textbooks. It was called PascoHub until D-037, and the repository, web addresses and settings keep that name.
Students upload papers under a public nickname; their real name and email never appear in the app.
Anyone can search by school, course code and year, and open a paper. Uploaders earn stars when other
signed-in students view and upvote their papers, and a leaderboard shows the top uploaders.

It is a 2-week class project for the Education domain. See [docs/01-overview.md](docs/01-overview.md).

## Stack

| Part | Choice |
| --- | --- |
| Frontend (`client/`) | React, Vite, JavaScript (no TypeScript), Tailwind CSS, React Router |
| Backend (`server/`) | Node.js, Express |
| Database | PostgreSQL on Neon, through Prisma |
| Files | Cloudinary |
| Uploads | multer, sharp, file-type |
| Auth | bcrypt and JWT (Bearer token) |
| Security basics | helmet, cors, express-rate-limit |

## Quick start

You need Git, Node.js LTS (22 or 24) and the free accounts in [docs/SETUP.md](docs/SETUP.md).

```powershell
git clone https://github.com/kingsley-anord/pascohub.git
cd pascohub
npm install                      # once: installs the push guard, no packages
```

Then, in two terminals (after the client and server exist, tasks F-01 and B-01):

```powershell
cd server; npm install; npm run dev    # API on http://localhost:4000
cd client; npm install; npm run dev    # app on http://localhost:5173
```

The screens run on mock data until `VITE_USE_MOCKS=false` in `client/.env`. Full steps: [docs/SETUP.md](docs/SETUP.md).

## Docs

- [AGENTS.md](AGENTS.md): the rules for every person and every coding agent
- [CONTRIBUTING.md](CONTRIBUTING.md): branches, pull requests, reviews and conflicts
- [docs/README.md](docs/README.md): all the docs, in reading order
- [docs/STATUS.md](docs/STATUS.md): where the build is right now
- [ARCHITECTURE.md](ARCHITECTURE.md): how the code is laid out and how a request flows

## Team

Roles and who owns which files: [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md).
The lead reviews and merges every pull request and is the only person who releases to `main`.
