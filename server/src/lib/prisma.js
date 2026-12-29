import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

import { env } from '../config/env.js';

/** The one database client. Services import it; controllers don't. */
export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  // The defaults (2 and 5 seconds) are tight for Neon, which sleeps when idle and is far from Ghana.
  transactionOptions: { maxWait: 10_000, timeout: 15_000 },
});
