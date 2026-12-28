// Loads the schools. Safe to run again: schools that are already there are left as they are.
import { readFileSync } from 'node:fs';

import { prisma } from '../src/lib/prisma.js';
import { buildSchoolRows } from './schoolRows.js';

const readJson = (name) => JSON.parse(readFileSync(new URL(`./data/${name}`, import.meta.url), 'utf8'));

try {
  const data = buildSchoolRows(readJson('schools.json'), readJson('school-aliases.json').schools);
  const { count } = await prisma.school.createMany({ data, skipDuplicates: true });
  console.log(`Added ${count} schools. The database now has ${await prisma.school.count()}.`);
} finally {
  await prisma.$disconnect();
}
