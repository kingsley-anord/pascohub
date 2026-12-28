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

Fill in the values in DS-03. Check every text colour against its background with a contrast checker (for
example webaim.org/resources/contrastchecker): body text needs at least **4.5:1**, large text (24 px, or
19 px bold) and icons or borders at least **3:1**.

| Token | Tailwind class examples | Value | Contrast on white | Used for |
| --- | --- | --- | --- | --- |
| `primary` | `bg-primary`, `text-primary` | | | Main buttons, links, the logo |
| `primary-dark` | `hover:bg-primary-dark` | | | Hover and pressed states |
| `accent` | `bg-accent` | | | Stars, highlights |
| `gray-50` to `gray-900` | `text-gray-700`, `border-gray-200` | | | Text, borders, backgrounds |
| `success` | `text-success` | | | "Uploaded" messages |
| `warning` | `text-warning` | | | "Waking up the server" |
| `error` | `text-error`, `border-error` | | | Form errors, failed requests |

## Type

| Token | Size | Line height | Weight | Used for |
| --- | --- | --- | --- | --- |
| `text-sm` | | | | Labels, small notes |
| `text-base` | 16 px | | | Body text and inputs (never smaller on phones) |
| `text-lg` | | | | Card titles |
| `text-2xl` | | | | Page titles |
| Font family | | | | `font-sans` everywhere |

Load the font with a `<link>` in `client/index.html` (with `display=swap`). Self-hosting a font with a
package needs the lead's OK.

## Tokens in the Tailwind config

`client/tailwind.config.js` is the single source of truth for design values. Components use the class names
(`bg-primary`, `text-error`), never hex values or one-off sizes.

```js
// client/tailwind.config.js (shape only: the design owner fills in the values in DS-05)
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '', dark: '' },
        accent: '',
        success: '',
        warning: '',
        error: '',
        // gray: { 50: '', 100: '', ... 900: '' }
      },
      fontFamily: {
        sans: ['', 'system-ui', 'sans-serif'],
      },
    },
  },
};
```

With Tailwind version 4 ([Q-009](OPEN-QUESTIONS.md)), the config file is not read by itself: load it from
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
- Every screen needs a loading, an empty and an error look ([05-frontend.md](05-frontend.md)).
