# Design

The name, the logo and the design system, and how the design values reach the code. The design owner
(`@kingsley-anord`) owns this file's values and `client/tailwind.config.js`.

## Design tasks

| ID | Task | Delivers | Target day |
| --- | --- | --- | --- |
| DS-01 | Shortlist 3 names from Pasco, PascoHub, MyPasco, Pasco GH (or better ones); check each is free on Instagram, X and TikTok; run the group vote | The chosen name, recorded as D-010 ([Q-001](OPEN-QUESTIONS.md)) | 2 |
| DS-02 | A simple logo as SVG: a wordmark plus a small icon that still reads at 32 px | `client/public/logo.svg`, `client/public/icon.svg`, a favicon | 4 |
| DS-03 | Colours: 1 primary, 1 accent, a neutral grey scale, and success, warning and error, all passing WCAG AA on white | The colour table below, filled in | 4 |
| DS-04 | One font from Google Fonts (Inter or similar) and a type scale | The type table below, filled in | 4 |
| DS-05 | Put the values into the Tailwind config, the single source of truth | A PR changing `client/tailwind.config.js` and this file | 4 |
| DS-06 | Rough mobile layouts for Home, Search results, Paper and Upload (Figma, Penpot or photos of paper sketches) | Links or images in the DS-06 issue | 3 |

## Colours

Check every text colour against its background with a contrast checker (for
example webaim.org/resources/contrastchecker): body text needs at least **4.5:1**, large text (24 px, or
19 px bold) and icons or borders at least **3:1**.

| Token | Tailwind class examples | Value | Contrast on white | Used for |
| --- | --- | --- | --- | --- |
| `primary` | `bg-primary`, `text-primary` | `#1D4390` | 9.30 | Main buttons, links, the logo |
| `primary-dark` | `hover:bg-primary-dark` | `#14306B` | 12.61 | Hover and pressed states |
| `primary-deep` | `bg-primary-deep` | `#0F2452` | 15.06 | Home's top section, under white or `gray-200` text (11.24) |
| `primary-soft` | `bg-primary-soft` | `#E1E9F7` | background | The highlighted row in a list, secondary buttons (`primary` on it: 7.62) |
| `accent` | `text-accent`, `fill-accent` | `#C77700` | 3.46 | Stars and icons only, never text |
| `success` | `text-success` | `#18794E` | 5.41 | "Uploaded" messages |
| `warning` | `text-warning` | `#9A5B00` | 5.43 | "Waking up the server" |
| `error` | `text-error`, `border-error` | `#C4281C` | 5.73 | Form errors, failed requests |
| `card` | `bg-card` | `#FAFBFD` | background | Cards, empty and error boxes. White is for the boxes people type in |
| `gray-50` | `bg-gray-50` | `#EFF2F7` | background | The page |
| `gray-100` | `bg-gray-100` | `#E6EAF1` | background | Hover, disabled boxes |
| `gray-200` | `border-gray-200` | `#D9DFE8` | 1.34 | Lines that only decorate, skeletons |
| `gray-300` | `border-gray-300` | `#C4CBD6` | 1.63 | Dashed empty boxes |
| `gray-400` | `border-input` | `#7D889B` | 3.58 | Borders of inputs |
| `gray-500` | `text-gray-500` | `#5F6B7F` | 5.41 | Placeholders, quiet icons |
| `gray-600` | `text-gray-600` | `#4C576A` | 7.29 | Secondary text |
| `gray-700` | `text-gray-700` | `#364052` | 10.44 | Ghost buttons |
| `gray-800` | `text-gray-800` | `#222B3A` | 14.24 | Labels |
| `gray-900` | `text-gray-900` | `#131A26` | 17.45 | Body text, titles |

The page and the cards are soft on purpose, so check colours on `gray-50`, the darker of the two: there `gray-500` has
4.8, `success` and `warning` 4.8, `error` 5.1, and `accent` and `gray-400` (never text) 3.1 or more.

Tailwind's own palette is switched off, so only these colours exist. shadcn/ui names (`background`, `muted`,
`destructive`, `border`, `input`, `ring` and so on) point at the same values in the config. shadcn/ui normally
uses `accent` for hover backgrounds; ours use `gray-100`, because `accent` is the amber for stars.

## Type

| Token | Size | Line height | Weight | Used for |
| --- | --- | --- | --- | --- |
| `text-sm` | 14 px | 20 px | 400, labels 600 | Labels, small notes |
| `text-base` | 16 px | 24 px | 400, buttons 600 | Body text and inputs (never smaller on phones) |
| `text-lg` | 18 px | 26 px | 600 | Card and section titles |
| `text-2xl` | 24 px | 32 px | 700 | Page titles |
| Font family | | | | Inter, as `font-sans`, everywhere |

Inter is self-hosted through `@fontsource-variable/inter` (approved by the lead), imported in
`client/src/main.jsx`. These four sizes are the only ones in the theme.

## The logo and the app icon

- `client/public/icon.svg`: the icon. The browser tab and the header use it.
- `client/public/logo.svg`: the icon with the name, as shapes, so it needs no font. It has dark text: use it on
  white or light backgrounds only. The blue header shows the icon with the name in white instead.

To change the icon:

1. Replace `client/public/icon.svg`: square, and it still reads at 32 px. Change the icon inside `logo.svg` too.
2. In `server/`, run `npm run icons`. It makes the four PNG files that phones use, and `favicon.ico`.
3. Commit all the files. People who installed the app may see the old icon for a while.

The maskable and iPhone icons are filled to the corners with `primary` (a server test checks it). An icon that is
not on `primary` needs its colour changed in `server/scripts/make-icons.mjs`.

## Tokens in the Tailwind config

`client/tailwind.config.js` is the single source of truth for design values. Components use the class names
(`bg-primary`, `text-error`), never hex values or one-off sizes.

With Tailwind version 4 ([D-021](DECISIONS.md)), the config file is not read by itself: load it from
the main CSS file, `client/src/index.css`:

```css
@import "tailwindcss";
@config "../tailwind.config.js";
```

**Changing a token:** a small PR by the design owner (or approved by them, [CODEOWNERS](../.github/CODEOWNERS)),
with the new contrast numbers in this file.

## Layout basics

- Phone first: design at 360 px wide, then 768 px and 1280 px.
- Tap targets at least 44 px high. Visible focus outlines for keyboard users.
- Spacing from Tailwind's default scale (`p-2`, `p-4`, `gap-6`); no one-off pixel values.
- The phone bar floats on "clear glass" (`glass` in `client/src/index.css`): white at 65% over a blur, or nearly
  solid white without blur or when people ask for less transparency. Text on glass is `gray-800` or `primary-dark`,
  which pass WCAG AA even over black.
- Every screen needs a loading, an empty and an error look ([05-frontend.md](05-frontend.md)).
- The shared components already do all of this: [COMPONENTS.md](COMPONENTS.md).
