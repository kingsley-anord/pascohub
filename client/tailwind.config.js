// The single source of truth for design values (docs/DESIGN.md). Owner: the design owner.
// Every colour, font and text size in the app comes from here, including the shadcn/ui components.

const white = '#FFFFFF';
const primary = { DEFAULT: '#1D4390', dark: '#14306B', soft: '#EAF0FA', foreground: white };
const error = '#C4281C';
const gray = {
  50: '#F6F8FB',
  100: '#EDF0F5',
  200: '#DDE2EA',
  300: '#C4CBD6',
  400: '#8590A2',
  500: '#647084',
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
      card: { DEFAULT: white, foreground: gray[900] },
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
