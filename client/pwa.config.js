import tailwind from './tailwind.config.js';

const { primary, gray } = tailwind.theme.colors;

/** The installable app (F-13, D-020): its name and icons, and what the service worker keeps on the phone. */
export const pwa = {
  // A new version waits until the person agrees (components/UpdateNotice.jsx), so no half-filled form is lost.
  registerType: 'prompt',
  injectRegister: false,
  manifest: {
    id: '/',
    name: 'PascoHub',
    short_name: 'PascoHub',
    description: 'Find and share past exam questions from Ghanaian tertiary schools.',
    lang: 'en',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: primary.DEFAULT,
    background_color: gray[50],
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
