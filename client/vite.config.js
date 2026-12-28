import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // The API only allows http://localhost:5173 (CLIENT_ORIGIN), so never move to another port silently.
  server: { port: 5173, strictPort: true },
  test: { environment: 'node', include: ['src/**/*.test.js'] },
});
