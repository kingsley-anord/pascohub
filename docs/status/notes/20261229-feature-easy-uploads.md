# Easier uploads (2026-12-29)

Branch `feature/easy-uploads` · Issue: none · Agent: Claude Code

- Large photos are made smaller in the browser before sending, and stay upright. PDFs are sent as they are.
- HEIC becomes JPEG where the browser can read it (Safari). Elsewhere the clear message stays.
- A failed upload says why next to the Upload button and goes to the first field with a problem.
- Offline, a lost connection, a very slow one and no answer each have their own message.
- A bar shows how much is sent. What is filled in survives leaving the page or having to log in again.
- No server, data contract, setting or package changes.

**Gotchas**
- Uploads go through `http.upload` (XMLHttpRequest), because `fetch` can't tell how much has been sent.
- iPhones only turn HEIC into JPEG by themselves when HEIC is *not* in the file picker's `accept` list.
- In an effect, put `scrollIntoView` in braces: new Chrome returns a promise from it, and React crashes on that.
- The kept form is in memory only: reloading the page loses it.
