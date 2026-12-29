import { expect, it } from 'vitest';

import { readEnv } from './env.js';

const GOOD = {
  NODE_ENV: 'development',
  PORT: '4000',
  DATABASE_URL: 'postgresql://a:b@db-pooler.test/app',
  DIRECT_URL: 'postgresql://a:b@db.test/app',
  JWT_SECRET: 'x'.repeat(32),
  JWT_EXPIRES_IN: '7d',
  CLIENT_ORIGIN: 'http://localhost:5173',
  CLOUDINARY_CLOUD_NAME: 'test-cloud',
  CLOUDINARY_API_KEY: 'test-key',
  CLOUDINARY_API_SECRET: 'only-for-tests',
  CLOUDINARY_FOLDER: 'dev-test',
};

it('accepts good settings and turns PORT into a number', () => {
  expect(readEnv(GOOD).PORT).toBe(4000);
});

it.each(Object.keys(GOOD))('names %s when it is empty', (name) => {
  expect(() => readEnv({ ...GOOD, [name]: '' })).toThrow(`${name} is missing`);
});

it('explains a wrong setting without showing its value', () => {
  const read = () => readEnv({ ...GOOD, JWT_SECRET: 'short-secret', CLIENT_ORIGIN: 'http://localhost:5173/' });
  expect(read).toThrow('JWT_SECRET must be at least 32 characters');
  expect(read).toThrow('CLIENT_ORIGIN must be an address with no slash');
  expect(read).not.toThrow('short-secret');
});
