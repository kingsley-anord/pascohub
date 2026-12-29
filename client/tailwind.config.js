// The single source of truth for design values (docs/DESIGN.md). Owner: the design owner.
// Every colour, font and text size in the app comes from here, including the shadcn/ui components.

const white = '#FFFFFF';
const primary = { DEFAULT: '#1D4390', dark: '#14306B', deep: '#0F2452', soft: '#E1E9F7', foreground: white };
const card = '#FAFBFD'; // softer than white, which is kept for the boxes people type in
const error = '#C4281C';
const gray = {
  50: '#EFF2F7',
  100: '#E6EAF1',
  200: '#D9DFE8',
  300: '#C4CBD6',
  400: '#7D889B',
  500: '#5F6B7F',
  600: '#4C576A',
  700: '#364052',
  800: '#222B3A',
  900: '#131A26',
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
      primary,
      accent: '#C77700', // stars and icons only, never text (3.46 on white)
      success: '#18794E',
      warning: '#9A5B00',
      error,

      // The names shadcn/ui components use, pointing at the same values.
      background: white,
      foreground: gray[900],
      card: { DEFAULT: card, foreground: gray[900] },
      popover: { DEFAULT: white, foreground: gray[900] },
      secondary: { DEFAULT: gray[100], foreground: gray[800] },
      muted: { DEFAULT: gray[100], foreground: gray[600] },
      destructive: { DEFAULT: error, foreground: white },
      border: gray[200],
      input: gray[400],
      ring: primary.DEFAULT,
    },
    fontFamily: {
      sans: ['Inter Variable', 'system-ui', 'sans-serif'],
    },
    fontSize: {
      sm: ['0.875rem', { lineHeight: '1.25rem' }],
      base: ['1rem', { lineHeight: '1.5rem' }],
      lg: ['1.125rem', { lineHeight: '1.625rem' }],
      '2xl': ['1.5rem', { lineHeight: '2rem' }],
    },
  },
};
