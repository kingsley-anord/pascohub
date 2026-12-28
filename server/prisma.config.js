import { existsSync } from 'node:fs';

import { defineConfig } from 'prisma/config';

// Prisma's commands use the direct connection. The app uses the pooled one (src/lib/prisma.js).
if (existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.js',
  },
  // Not env('DIRECT_URL'): `prisma generate` must also work where no database is set.
  datasource: { url: process.env.DIRECT_URL },
});
