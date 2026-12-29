// The single source of truth for design values (docs/DESIGN.md). Owner: the design owner.
// Every colour, font, text size and corner in the app comes from here, including the shadcn/ui components.

/** Each colour in light and in dark mode. The person's choice picks one, or else the device's setting (see `plugins`). */
const COLOURS = {
  //                  light      dark
  bar: ['#1D4390', '#101C38'], // the header, the top of the welcome screen and the phone's status bar
  'bar-end': ['#0F2452', '#1C3060'], // where the top of Home fades to, starting from `bar`
  primary: ['#1D4390', '#2F5FC4'], // filled buttons, under white text
  'primary-dark': ['#14306B', '#264FA6'], // the same, pressed
  'primary-soft': ['#E1E9F7', '#1D2E55'],
  brand: ['#1D4390', '#93B4FA'], // blue text, icons and outlines
  'brand-strong': ['#14306B', '#B9CEFF'],
  accent: ['#B86C00', '#F0A23A'], // stars and icons only, never text
  success: ['#176F48', '#6FD3A0'],
  warning: ['#8F5300', '#F0B95C'],
  error: ['#C4281C', '#FF9B90'],
  card: ['#EFF4F1', '#151E2F'],
  field: ['#EFF4F1', '#0F1726'], // boxes people type in
  popover: ['#EFF4F1', '#1C273B'], // lists and dialogs, above the page
  glass: ['#EFF4F1', '#1A2436'],
  overlay: ['#131A26', '#000000'], // behind a dialog
  'rainbow-red': ['#DC2626', '#FF7A70'], // the seven are only for the loading star and its line
  'rainbow-orange': ['#CC5500', '#FFA94D'],
  'rainbow-yellow': ['#A07800', '#FFE04A'],
  'rainbow-green': ['#16873F', '#5FD98A'],
  'rainbow-blue': ['#1D74E0', '#5CB2FF'],
  'rainbow-indigo': ['#4A3FD6', '#8F96FF'],
  'rainbow-violet': ['#A32BD0', '#DD8CFF'],
  'gray-50': ['#E0E9E4', '#0B111D'], // the page
  'gray-100': ['#D3DED8', '#202B40'],
  'gray-200': ['#C5D2CB', '#2A364C'],
  'gray-300': ['#AEBFB6', '#3D4A62'],
  'gray-400': ['#6C7D74', '#72809A'],
  'gray-500': ['#506158', '#97A4BA'],
  'gray-600': ['#4C576A', '#AEB9CB'],
  'gray-700': ['#364052', '#C6CFDD'],
  'gray-800': ['#222B3A', '#DEE4EE'],
  'gray-900': ['#131A26', '#F2F5FA'],
};

const pick = (index) => Object.fromEntries(Object.entries(COLOURS).map(([name, values]) => [name, values[index]]));

/** The plain values, for what can't read CSS: the manifest, the status bar, the icons and the contrast test. */
export const palette = { light: pick(0), dark: pick(1) };

const toCss = (colours) => Object.fromEntries(Object.entries(colours).map(([name, value]) => [`--c-${name}`, value]));
const dark = { 'color-scheme': 'dark', ...toCss(palette.dark) };
const c = (name) => `var(--c-${name})`;

const white = '#FFFFFF'; // on `bar`, `primary` and scans of paper, in both modes
const gray = Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => [step, c(`gray-${step}`)]));

/** A school's round badge, under white text. The same in both modes, so a school always has its own colour. */
export const badges = {
  blue: '#2F5FC4',
  teal: '#0F7480',
  green: '#1F7A4D',
  olive: '#6B6B14',
  brown: '#9A5412',
  red: '#B83A32',
  pink: '#A83A78',
  purple: '#6D4BB8',
};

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
      badge: badges,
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
        ':root': { 'color-scheme': 'light', ...toCss(palette.light) },
        '@media (prefers-color-scheme: dark)': { ':root:not([data-theme="light"])': dark },
        ':root[data-theme="dark"]': dark,
      }),
  ],
};
