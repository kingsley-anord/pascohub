# Server core (2026-12-28)

Branch `feature/server-core` · Issue #None (the lead approved B-01 to B-05 as one PR) · Agent: Claude Code

- The API runs: health check, security settings, one error shape, and a clear stop when a setting is missing.
- The whole database schema is in, with its first migration, and all 318 schools can be seeded.
- Ready to use: `GET /schools`, `GET /schools/:slug/courses`, sign up, log in and `GET /auth/me`.
- `requireAuth` protects a route and sets `req.user = { id, role }`. `validate` checks input with zod.
- Q-007 (nicknames) and Q-011 (Prisma 7.10.1) are closed.

**Gotchas**
- Install Prisma packages at exactly 7.10.1. Plain `npm install prisma` gives version 8, a rewrite our code doesn't fit.
- Run `npm run build` after `npm install` and after every schema change: it creates the Prisma client.
- Courses are empty until uploads work (B-07).
- Seeding again adds missing schools but does not change existing ones, so new aliases need a plan (CT-02).
- B-06 must add the four Cloudinary settings to `src/config/env.js`.
