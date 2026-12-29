// The single source of truth for design values (docs/DESIGN.md). Owner: the design owner.
// Every colour, font, text size and corner in the app comes from here, including the shadcn/ui components.

/** Each colour in light and in dark mode. The device's own setting picks one (see `plugins`). */
const COLOURS = {
  //                  light      dark
  bar: ['#1D4390', '#101C38'], // the header, the top of the welcome screen and the phone's status bar
  'bar-end': ['#0F2452', '#1C3060'], // where the top of Home on phones fades to, starting from `bar`
  primary: ['#1D4390', '#2F5FC4'], // filled buttons, under white text
  'primary-dark': ['#14306B', '#264FA6'], // the same, pressed
  'primary-soft': ['#E1E9F7', '#1D2E55'],
  brand: ['#1D4390', '#93B4FA'], // blue text, icons and outlines
  'brand-strong': ['#14306B', '#B9CEFF'],
  accent: ['#C77700', '#F0A23A'], // stars and icons only, never text
  success: ['#18794E', '#6FD3A0'],
  warning: ['#9A5B00', '#F0B95C'],
  error: ['#C4281C', '#FF9B90'],
  card: ['#FAFBFD', '#151E2F'],
  field: ['#FFFFFF', '#0F1726'], // boxes people type in
  popover: ['#FFFFFF', '#1C273B'], // lists and dialogs, above the page
  glass: ['#FFFFFF', '#1A2436'],
  overlay: ['#131A26', '#000000'], // behind a dialog
  'gray-50': ['#EFF2F7', '#0B111D'], // the page
  'gray-100': ['#E6EAF1', '#202B40'],
  'gray-200': ['#D9DFE8', '#2A364C'],
  'gray-300': ['#C4CBD6', '#3D4A62'],
  'gray-400': ['#7D889B', '#72809A'],
  'gray-500': ['#5F6B7F', '#97A4BA'],
  'gray-600': ['#4C576A', '#AEB9CB'],
  'gray-700': ['#364052', '#C6CFDD'],
  'gray-800': ['#222B3A', '#DEE4EE'],
  'gray-900': ['#131A26', '#F2F5FA'],
};

const pick = (index) => Object.fromEntries(Object.entries(COLOURS).map(([name, values]) => [name, values[index]]));

/** The plain values, for what can't read CSS: the manifest, the status bar, the icons and the contrast test. */
export const palette = { light: pick(0), dark: pick(1) };

const toCss = (colours) => Object.fromEntries(Object.entries(colours).map(([name, value]) => [`--c-${name}`, value]));
const c = (name) => `var(--c-${name})`;

const white = '#FFFFFF'; // on `bar`, `primary` and scans of paper, in both modes
const gray = Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => [step, c(`gray-${step}`)]));

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    // Replaces Tailwind's own palette on purpose: a class like bg-purple-500 does nothing here.
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white,
      gray,
      bar: { DEFAULT: c('bar'), end: c('bar-end') },
      primary: { DEFAULT: c('primary'), dark: c('primary-dark'), soft: c('primary-soft'), foreground: white },
      brand: { DEFAULT: c('brand'), strong: c('brand-strong') },
      accent: c('accent'),
      success: c('success'),
      warning: c('warning'),
      error: c('error'),
      glass: c('glass'),
      overlay: c('overlay'),

      // The names shadcn/ui components use, pointing at the same values.
      background: c('field'),
      foreground: gray[900],
      card: { DEFAULT: c('card'), foreground: gray[900] },
      popover: { DEFAULT: c('popover'), foreground: gray[900] },
      secondary: { DEFAULT: gray[100], foreground: gray[800] },
      muted: { DEFAULT: gray[100], foreground: gray[600] },
      destructive: { DEFAULT: '#C4281C', foreground: white },
      border: gray[200],
      input: gray[400],
      ring: c('brand'),
    },
    fontFamily: {
      sans: ['Inter Variable', 'system-ui', 'sans-serif'],
    },
    fontSize: {
      sm: ['0.875rem', { lineHeight: '1.25rem' }],
      base: ['1rem', { lineHeight: '1.5rem' }],
      lg: ['1.125rem', { lineHeight: '1.625rem' }],
      '2xl': ['1.5rem', { lineHeight: '2rem' }],
      '4xl': ['2.5rem', { lineHeight: '2.75rem' }],
    },
    // Large corners, like an iPhone's. A shape inside another takes the next size down.
    borderRadius: {
      xs: '0.375rem', // tick boxes
      sm: '0.625rem', // small pictures, rows in a list
      md: '1rem', // buttons, fields, small boxes
      lg: '1.5rem', // cards, dialogs, big pictures
      xl: '2rem', // the phone bar, the welcome screen
      full: '9999px',
    },
  },
  plugins: [
    ({ addBase }) =>
      addBase({
        ':root': { 'color-scheme': 'light dark', ...toCss(palette.light) },
        '@media (prefers-color-scheme: dark)': { ':root': toCss(palette.dark) },
      }),
  ],
};
