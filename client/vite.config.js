import { readdirSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

import { pwa } from './pwa.config.js';
import { palette } from './tailwind.config.js';

/** Colours the browser's and the phone's status bar like the header, in light and in dark mode. */
const themeColor = {
  name: 'theme-color',
  transformIndexHtml: () =>
    Object.entries(palette).map(([mode, colours]) => ({
      tag: 'meta',
      attrs: { name: 'theme-color', content: colours.bar, media: `(prefers-color-scheme: ${mode})` },
      injectTo: 'head',
    })),
};

/** Stops a live build on Vercel with missing settings: they are read now, not when the site runs. */
const checkLiveSettings = {
  name: 'check-live-settings',
  configResolved({ env }) {
    if (process.env.VERCEL_ENV !== 'production') return;
    if (env.VITE_USE_MOCKS !== 'false' || !/^https:\/\/[^/]+\/api$/.test(env.VITE_API_URL ?? '')) {
      throw new Error(
        'In Vercel, set VITE_USE_MOCKS to false and VITE_API_URL to the Render address followed by /api, then redeploy.',
      );
    }
  },
};

/** The schools that have a logo in public/school-logos, by slug. */
const schoolLogos = readdirSync(new URL('./public/school-logos', import.meta.url))
  .filter((file) => file.endsWith('.png'))
  .map((file) => file.slice(0, -4));

export default defineConfig({
  define: { __SCHOOL_LOGOS__: JSON.stringify(schoolLogos) },
  plugins: [react(), tailwindcss(), VitePWA(pwa), themeColor, checkLiveSettings],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // The API only allows http://localhost:5173 (CLIENT_ORIGIN), so never move to another port silently.
  server: { port: 5173, strictPort: true },
  test: { environment: 'node', include: ['src/**/*.test.js'] },
});
