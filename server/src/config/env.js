import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { z } from 'zod';

const isPostgresUrl = (value) => /^postgres(ql)?:\/\//.test(value);

// Every setting the server needs (.env.example).
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production'], 'must be development or production'),
  PORT: z.coerce.number('must be a number').int().min(1, 'must be a number, for example 4000'),
  DATABASE_URL: z.string().refine(isPostgresUrl, 'must be the pooled postgresql:// address from Neon'),
  DIRECT_URL: z.string().refine(isPostgresUrl, 'must be the direct postgresql:// address from Neon'),
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters (docs/SETUP.md, step 6)'),
  JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/, 'must look like 7d or 12h'),
  CLIENT_ORIGIN: z.string().regex(/^https?:\/\/[^/]+$/, 'must be an address with no slash at the end'),
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
  CLOUDINARY_FOLDER: z.string().regex(/^[\w-]+(\/[\w-]+)*$/, 'must be a folder name, for example dev-yournickname'),
});

/** Checks the settings. The error names each bad one but never shows its value. */
export function readEnv(source) {
  const result = schema.safeParse(source);
  if (result.success) return result.data;
  const problems = result.error.issues.map(({ path: [name], message }) =>
    source[name] ? `  ${name} ${message}` : `  ${name} is missing`,
  );
  throw new Error(`Check these settings in server/.env (docs/SETUP.md, step 6):\n${problems.join('\n')}`);
}

function loadEnv() {
  // Settings already in the environment (Render, tests) win over the file.
  const file = fileURLToPath(new URL('../../.env', import.meta.url));
  if (existsSync(file)) process.loadEnvFile(file);
  try {
    return readEnv(process.env);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

/** The only place the app reads settings from. */
export const env = loadEnv();
