import { defineConfig } from 'vitest/config';

// Made-up settings: the tests never use server/.env and never connect to a database.
export default defineConfig({
  test: {
    env: {
      NODE_ENV: 'test',
      PORT: '4000',
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
      DIRECT_URL: 'postgresql://test:test@localhost:5432/test',
      JWT_SECRET: 'only-for-tests-only-for-tests-only-for-tests',
      JWT_EXPIRES_IN: '7d',
      CLIENT_ORIGIN: 'http://localhost:5173',
    },
  },
});
