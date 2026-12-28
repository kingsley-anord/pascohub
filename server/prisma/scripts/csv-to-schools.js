// One-off: turns prisma/data/schools.csv into schools.json (docs/SETUP.md, "Converting the school list").
// Run in server/: node prisma/scripts/csv-to-schools.js
import { readFileSync, writeFileSync } from 'node:fs';

import { parse } from 'csv-parse/sync';

const folder = new URL('../data/', import.meta.url);
const csv = readFileSync(new URL('schools.csv', folder), 'utf8');

const schools = parse(csv, { bom: true, columns: true, skip_empty_lines: true }).map((row) => {
  const name = row['Institution Name'].replace(/\s+/g, ' ').trim();
  return {
    name,
    shortName: name.match(/\(([A-Z]{2,})\)$/)?.[1] ?? null,
    category: row.Category.trim() || null,
  };
});

if (schools.some((school) => !school.name)) throw new Error('A row has no Institution Name.');
if (new Set(schools.map((school) => school.name)).size !== schools.length) {
  throw new Error('Two rows have the same Institution Name.');
}

const lines = schools.map((school) => `  ${JSON.stringify(school)}`).join(',\n');
writeFileSync(new URL('schools.json', folder), `[\n${lines}\n]\n`);
console.log(`Wrote ${schools.length} schools to prisma/data/schools.json`);
