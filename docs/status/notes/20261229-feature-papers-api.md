# Papers API (2026-12-29)

Branch `feature/papers-api` · Issue #None (the lead approved B-06 to B-09 as one PR) · Agent: Claude Code

- `POST /papers` works: file checks, upright WebP photos with thumbnails, Cloudinary, 20 papers a day.
- `GET /papers` (search) and `GET /papers/:id` work. A guest, or someone whose login ran out, gets `viewer: null`.
- `POST /papers/:id/view` and `/vote` move the counts and the uploader's stars together.
- New packages: multer, file-type, sharp, cloudinary. Run `npm install` in `server/`.
- The four Cloudinary settings are now required: the server stops at start and names a missing one.
- `node scripts/live-check.mjs` in `server/` checks all of this on your own Neon and Cloudinary, then cleans up.

**Gotchas**
- A thumbnail's Cloudinary key is the page's `storageKey` plus `_thumb`. B-11 must delete both.
- PDFs are stored with Cloudinary's `image` type. Turn on PDF delivery (SETUP.md, step 5) or they answer 401.
- A hidden paper earns nothing: views are not counted and votes get `NOT_FOUND`, for admins too.
