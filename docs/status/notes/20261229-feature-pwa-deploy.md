# Installable app and ready to deploy (2026-12-29)

Branch `feature/pwa-deploy` · Issue: none (approved by the lead) · Agent: Claude Code

- F-13: the app installs on Android and iPhone, with a placeholder icon (docs/DESIGN.md, "The app icon").
- A new version waits until the person presses Update, so a half-filled upload is never lost.
- Only the app's own files are kept on the phone. Every API answer now says `no-store`.
- B-13 is prepared, not done: `client/vercel.json`, Node 22 to 24 in both `package.json` files, and exact steps.
- New package: `vite-plugin-pwa`. New Render setting: `NODE_VERSION`.
- Still to test on real phones and the live site: TC-30 and TC-32 to TC-34.

**Gotchas**
- Render and Vercel now pick Node 26 for new projects unless told otherwise. We use 24.
- Reports differ on how many proxies Render has, so the server trusts address ranges, not a count.
- `npm run dev` has no service worker. Use `npm run build` and `npm run preview`.
