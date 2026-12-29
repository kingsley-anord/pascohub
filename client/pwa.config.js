import { palette } from './tailwind.config.js';

/** The installable app (F-13, D-020): its name and icons, and what the service worker keeps on the phone. */
export const pwa = {
  // A new version waits until the person agrees (components/UpdateNotice.jsx), so no half-filled form is lost.
  registerType: 'prompt',
  injectRegister: false,
  manifest: {
    id: '/', // never change it: phones would treat the app as a new one
    name: 'PascoBooks',
    short_name: 'PascoBooks',
    description: 'Past questions and free textbooks.',
    lang: 'en',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: palette.light.bar,
    background_color: palette.light['gray-50'],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    // Only the app's own files. There is no `runtimeCaching` on purpose: answers from the API and people's
    // papers are never kept. Adding it would leave one person's data on a shared phone.
    globPatterns: ['**/*.{js,css,html,svg}', 'assets/inter-latin-wght-*.woff2'],
    globIgnores: ['mock/**'],
    // Any page opens the app, but a file's own address (like a PDF) opens the file.
    navigateFallbackDenylist: [/\.[^/]+$/],
    cleanupOutdatedCaches: true,
  },
};
