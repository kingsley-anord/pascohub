# Architecture

How the code is laid out and how data moves. The shapes of every request and response are in
[docs/04-data-contract.md](docs/04-data-contract.md); the folder owners are in
[docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md).

## Client and server layout

One repo, two apps that run and deploy separately.

```text
client/                     React + Vite + Tailwind + React Router (JavaScript)
  src/
    main.jsx                app start
    router/                 all routes in one place (owner: lead)
    lib/                    http.js (fetch wrapper), config.js (reads VITE_ settings), auth token helpers
    components/             small shared UI pieces: Button, Field, Skeleton, EmptyState, ErrorState
    features/<name>/        one folder per feature: pages, components, api.js, mock.js
    mocks/                  shared fake data (data/*.json) and an in-memory store used by every mock.js
server/
  prisma/                   schema.prisma, migrations/, seed.js, data/ (owner: schema owner)
  src/
    index.js                starts the server
    app.js                  Express app: security middleware, /api routes, error handler
    config/env.js           reads and checks every environment value once, at start
    routes/index.js         mounts each feature's router under /api (owner: lead)
    middleware/             auth, rate limits, upload, error handler
    lib/                    prisma client, cloudinary client, AppError
    features/<name>/        <name>.routes.js, <name>.controller.js, <name>.service.js
```

Feature names on both sides: `auth`, `schools`, `papers` (search, paper page, delete), `upload`,
`stars` (views and votes), `reports`, `users` (profiles), `leaderboard`.

**Modules:** the server uses ES modules (`"type": "module"` in `server/package.json`), because
`file-type` is published as ES modules only ([D-011](docs/DECISIONS.md)). The client uses ES modules
through Vite.

## The request flow

```text
screen (features/<name>/SomePage.jsx)
  -> features/<name>/api.js            same functions whether mocks are on or off
     -> mocks on:  features/<name>/mock.js  -> mocks/ store (no network)
     -> mocks off: lib/http.js -> fetch(VITE_API_URL + path), adds "Authorization: Bearer <token>"
        -> server: app.js (helmet, cors, json, rate limits)
           -> routes/index.js -> features/<name>/<name>.routes.js
              -> middleware (requireAuth, upload, rate limit)
              -> controller: reads and checks the input, calls the service, sends JSON
              -> service: the rules (stars, visibility), Prisma queries, transactions
              -> Prisma -> PostgreSQL on Neon
```

- **Errors:** a controller or service throws `new AppError(code, status, message)`. One error handler in
  `app.js` turns it into `{ "error": { "code", "message" } }`. Any other error becomes `SERVER_ERROR`
  with status 500, and its details are logged, never sent to the browser.
- **Private fields:** public queries list their fields with Prisma `select`. `email` and `passwordHash`
  are only read inside the auth service.
- **Behind Render's proxies:** `trust proxy` lists the addresses to skip (`config/trustedProxies.js`), so
  `req.ip` is the real visitor and the rate limits count each one apart. Don't replace it with a number.
- **No copies of answers:** every `/api` answer says `Cache-Control: no-store`, and the client's service worker
  keeps only the app's own files (`client/pwa.config.js`).
- **Config:** `config/env.js` stops the server at start if a required setting is missing, with a message
  naming it. Nothing else reads `process.env`.

## The upload pipeline

`POST /api/papers` (multipart form: the paper fields plus `files[]`).

1. **Rate limit:** 20 papers per UTC day per user, counted in the database, so a restart doesn't reset it. It is
   checked again in step 7, because several uploads can arrive together.
2. **multer** with `memoryStorage`: files stay in memory, 10 MB each, at most 10. Too many or too big
   files stop here with `TOO_MANY_FILES` or `FILE_TOO_LARGE`.
3. **Real type check** with `file-type` on each buffer (the browser's mimetype can lie). Allowed: JPEG,
   PNG, WebP, PDF. HEIC is rejected with `HEIC_NOT_SUPPORTED` and a clear message. Anything else is
   `UNSUPPORTED_FILE_TYPE`. Either up to 10 images or exactly 1 PDF; a mix is `MIXED_FILES`.
4. **Images** go through sharp: `.rotate()` (fixes phone orientation), resize to 1600 px wide, WebP at
   quality 75, plus a 400 px wide thumbnail. sharp drops EXIF data, including GPS, by default. Never call
   `.withMetadata()`: location data would undo the anonymous nicknames.
5. **PDFs** pass through unchanged (10 MB cap from step 2). They get no thumbnail; the list shows a PDF
   badge.
6. **Cloudinary:** each processed file is uploaded from memory into `CLOUDINARY_FOLDER`. The returned
   `public_id` is kept as `storageKey`. Deleting needs the resource type used to upload, so everything,
   PDFs included, is uploaded as `image`. A thumbnail's key is its page's key plus `_thumb`.
7. **Database:** one `prisma.$transaction` finds or creates the course (normalised code, see
   [FR-CRS-01](docs/02-requirements.md#courses)), then creates the paper and its `PaperFile` rows.
8. **Clean up on failure:** if step 6 or 7 fails, delete the files uploaded in step 6, then return the error.

Nothing is ever written to the server disk: Render's free disk is wiped on every deploy.

## Auth

- **Sign up:** nickname, email and password. The password is hashed with bcrypt (cost 10). The email is
  stored lowercase and never leaves the server again.
- **Log in:** email or nickname plus password. On success the server returns a JWT signed with
  `JWT_SECRET`, valid for `JWT_EXPIRES_IN`, holding the user id and role.
- **Requests:** the client keeps the token in `localStorage` ([Q-012](docs/OPEN-QUESTIONS.md)) and sends
  `Authorization: Bearer <token>`. `requireAuth` checks it and sets `req.user`; routes that work for
  guests and users read it if present.
- **Change password:** `POST /auth/change-password` checks the current password and saves a new hash. Tokens already
  given out stay valid until they expire ([D-050](docs/DECISIONS.md)).
- **On 401** with `UNAUTHENTICATED`, the client clears the token and sends the person to `/login?next=<the page they were on>`.
- **Admin:** a user whose `role` is `ADMIN`. The lead sets it in Prisma Studio. Admins can delete any
  paper and restore hidden ones ([docs/03-roles-permissions.md](docs/03-roles-permissions.md)).
- **Limits**, per 15 minutes: 5 wrong passwords for one name from one network, 30 wrong passwords from one network,
  10 sign-ups from one network, and 5 wrong current passwords for one account when changing it. They are counted in the server's memory (`server/src/middleware/rateLimits.js`), so a
  restart clears them, and more than one server would need a shared store.

## Mocks and `VITE_USE_MOCKS`

The frontend builds every screen on mock data first (days 1 to 7), while the backend builds the API to the
same contract. Nobody waits on anybody.

- **Where they live:** shared fake data in `client/src/mocks/data/*.json` and a small in-memory store in
  `client/src/mocks/`. Each feature's `mock.js` reads and changes that store.
- **One switch:** `client/src/lib/config.js` reads `import.meta.env.VITE_USE_MOCKS === 'true'`. Each
  feature's `api.js` exports the same functions either way:

  ```js
  // client/src/features/papers/api.js (shape only)
  export function getPaper(id) {
    return config.useMocks ? mock.getPaper(id) : http.get(`/papers/${id}`);
  }
  ```

  Screens import only from `api.js`, never from `mock.js` or `http.js`.
- **Same shapes:** a mock returns exactly what the API returns, errors included, after a short delay
  (300 to 800 ms) so loading states show. The rules are in
  [docs/04-data-contract.md](docs/04-data-contract.md#mock-data-rules).
- **Switching off (days 8 to 10):** set `VITE_USE_MOCKS=false` and `VITE_API_URL` in `client/.env`,
  restart `npm run dev`. In production these are set in the hosting settings, and mocks are always off.
- **Keep them:** mocks stay in the repo after the switch, so screens can still be shown when the API is
  asleep or broken.
