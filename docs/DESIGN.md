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

Every colour has a light and a dark value. The choice under Theme in the account menu picks one, or else the device's own
setting ([D-045](DECISIONS.md)). Use the class names below and dark mode works by itself: no `dark:` classes in components.

A choice sets `data-theme` on `<html>`. `client/theme-tags.js` puts a small script in the page for that, so it happens before
anything is drawn. In CSS that needs more than another colour, use `@variant dark`, never `prefers-color-scheme`: that only
looks at the device (a test checks it).

`client/src/lib/colours.test.js` checks the contrast in both modes: text needs at least **4.5:1**, icons and the
borders of fields at least **3:1**. When you use a colour on a new background, add the pair to that test.

| Token | Class examples | Light | Dark | Used for |
| --- | --- | --- | --- | --- |
| `bar` | `bg-bar` | `#1D4390` | `#101C38` | The header, the top of the welcome screen, the status bar. White text |
| `bar-end` | `from-bar to-bar-end` | `#0F2452` | `#1C3060` | The lower end of Home's navy top. White text |
| `primary` | `bg-primary` | `#1D4390` | `#2F5FC4` | Main buttons, the active tab. White text |
| `primary-dark` | `hover:bg-primary-dark` | `#14306B` | `#264FA6` | The same, hovered and pressed |
| `primary-soft` | `bg-primary-soft` | `#E1E9F7` | `#1D2E55` | The highlighted row in a list, secondary buttons, the round shortcuts |
| `brand` | `text-brand`, `border-brand` | `#1D4390` | `#93B4FA` | Blue text, links, icons and outlines |
| `brand-strong` | `text-brand-strong` | `#14306B` | `#B9CEFF` | The active tab's label, hovered links |
| `accent` | `text-accent`, `fill-accent` | `#B86C00` | `#F0A23A` | Stars and icons only, never text |
| `success` | `text-success` | `#176F48` | `#6FD3A0` | "Uploaded" messages |
| `warning` | `text-warning` | `#8F5300` | `#F0B95C` | "Waking up the server" |
| `error` | `text-error`, `border-error` | `#C4281C` | `#FF9B90` | Form errors, failed requests |
| `card` | `bg-card` | `#EFF4F1` | `#151E2F` | Cards, empty and error boxes |
| `field` | `bg-background` | `#EFF4F1` | `#0F1726` | Boxes people type in, outline buttons |
| `popover` | `bg-popover` | `#EFF4F1` | `#1C273B` | Lists and dialogs |
| `glass` | `glass` | `#EFF4F1` | `#1A2436` | The phone bar, see-through |
| `overlay` | `bg-overlay/60` | `#131A26` | `#000000` | Behind a dialog |
| `rainbow-red` | `rainbow` | `#DC2626` | `#FF7A70` | The loading star and its line, with the six below. Nothing else |
| `rainbow-orange` | `rainbow` | `#CC5500` | `#FFA94D` | |
| `rainbow-yellow` | `rainbow` | `#A07800` | `#FFE04A` | |
| `rainbow-green` | `rainbow` | `#16873F` | `#5FD98A` | |
| `rainbow-blue` | `rainbow` | `#1D74E0` | `#5CB2FF` | |
| `rainbow-indigo` | `rainbow` | `#4A3FD6` | `#8F96FF` | |
| `rainbow-violet` | `rainbow` | `#A32BD0` | `#DD8CFF` | |
| `gray-50` | `bg-gray-50` | `#E0E9E4` | `#0B111D` | The page |
| `gray-100` | `bg-gray-100` | `#D3DED8` | `#202B40` | Hover, disabled boxes |
| `gray-200` | `border-gray-200` | `#C5D2CB` | `#2A364C` | Lines that only decorate, skeletons |
| `gray-300` | `border-gray-300` | `#AEBFB6` | `#3D4A62` | Dashed empty boxes |
| `gray-400` | `border-input` | `#6C7D74` | `#72809A` | Borders of inputs |
| `gray-500` | `text-gray-500` | `#506158` | `#97A4BA` | Placeholders, quiet icons |
| `gray-600` | `text-gray-600` | `#4C576A` | `#AEB9CB` | Secondary text |
| `gray-700` | `text-gray-700` | `#364052` | `#C6CFDD` | Ghost buttons |
| `gray-800` | `text-gray-800` | `#222B3A` | `#DEE4EE` | Labels |
| `gray-900` | `text-gray-900` | `#131A26` | `#F2F5FA` | Body text, titles |

- Blue as a background is `primary`; blue as text or a line is `brand`. In dark mode they are not the same.
- In light mode the page is soft sage and everything on it (cards, fields, lists, dialogs, the phone bar) is one lighter
  sage, so borders and shadows separate them ([D-035](DECISIONS.md)). The greys up to `gray-500` lean green to match.
- In dark mode the greys turn round: `gray-900` is always the strongest text and `gray-50` always the page.
- `white` is white in both modes: text on `bar` and `primary`, and behind scans of paper. Boxes use `bg-card`.
- `destructive` buttons are the same red in both modes.
- `badge-blue`, `-teal`, `-green`, `-olive`, `-brown`, `-red`, `-pink` and `-purple` are only for school badges, under white
  text. They are the same in both modes, and they are not the schools' own colours.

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
| `text-4xl` | 40 px | 44 px | 700 | The greeting on Home, from 768 px |
| Font family | | | | Inter, as `font-sans`, everywhere |

Inter is self-hosted through `@fontsource-variable/inter` (approved by the lead), imported in
`client/src/main.jsx`. These five sizes are the only ones in the theme.

## Corners

Large and soft, like an iPhone's. A shape inside another takes the next size down.

| Class | Size | Used for |
| --- | --- | --- |
| `rounded-xs` | 6 px | Tick boxes |
| `rounded-sm` | 10 px | Small pictures, rows in a list |
| `rounded-md` | 16 px | Buttons, fields, dropdown lists, small boxes |
| `rounded-lg` | 24 px | Cards, dialogs, large pictures |
| `rounded-xl` | 32 px | The phone bar, the welcome screen's top, Home's navy top |
| `rounded-full` | round | Icon circles, the search box on Home |

## The logo and the app icon

- `client/public/icon.svg`: the icon. The browser tab and the header use it.
- `client/public/logo.svg`: the icon with the name, as shapes, so it needs no font. It has dark text: use it on
  white or light backgrounds only. The header shows the icon with the name in white instead.
- The name is PascoBooks, written as one word with a capital P and B. The tagline: "Past questions and free textbooks."

To change the icon:

1. Replace `client/public/icon.svg`: square, and it still reads at 32 px. Change the icon inside `logo.svg` too, and the
   star in `LoadingStar.jsx` (a test compares them).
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
- The phone bar floats on "clear glass" (`glass` in `client/src/index.css`): light sage at 65% over a blur, or
  dark at 80% in dark mode, and nearly solid without blur or when people ask for less transparency. Text on glass is
  `gray-800` or `brand-strong`, which pass WCAG AA over any content.
- Behind every page is a very faint pattern of papers, books and stars ([D-051](DECISIONS.md)): `page-pattern` in
  `client/src/index.css`, with the drawings in `client/src/components/pagePattern.svg`. They are lighter than the page, and
  `colours.test.js` checks the text over them. Change a share there too.
- Movement: use `motion-safe:` for anything that spins or moves by itself.
- Every screen needs a loading, an empty and an error look ([05-frontend.md](05-frontend.md)).
- The shared components already do all of this: [COMPONENTS.md](COMPONENTS.md).
