import { applyTheme } from './src/lib/applyTheme.js';
import { THEME_KEY } from './src/lib/themeKey.js';
import { palette } from './tailwind.config.js';

/**
 * What vite.config.js adds to the page for light and dark mode: the status bar's colours, the same as the header's, and a
 * script that applies the person's choice before anything is drawn (D-045).
 */
export const themeTags = () => [
  ...['light', 'dark'].map((device) => ({
    tag: 'meta',
    attrs: {
      name: 'theme-color',
      content: palette[device].bar,
      media: `(prefers-color-scheme: ${device})`,
      'data-device': device,
      'data-light': palette.light.bar,
      'data-dark': palette.dark.bar,
    },
    injectTo: 'head',
  })),
  {
    tag: 'script',
    children: `try { (${applyTheme})(localStorage.getItem('${THEME_KEY}')); } catch { /* storage is blocked */ }`,
    injectTo: 'head',
  },
];
