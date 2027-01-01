import { readdirSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { POPULAR_SCHOOLS } from '../../client/src/features/home/popularSchoolList.js';
import { rankSchools } from '../../client/src/features/schools/rankSchools.js';
import { WELL_KNOWN_SCHOOLS } from '../../client/src/features/schools/wellKnownSchools.js';
import { buildSchoolRows, makeAcronym, makeSlug } from './schoolRows.js';

const readJson = (name) => JSON.parse(readFileSync(new URL(`./data/${name}`, import.meta.url), 'utf8'));

describe('makeAcronym', () => {
  it.each([
    ['Kwame Nkrumah University of Science and Technology', 'knust'],
    ['University of Education, Winneba', 'uew'],
    ['S.D. Dombo University of Business and Integrated Development Studies', 'sdubids'],
    ['Open University of Malaysia (OUM)', 'oum'],
    ['Business University of Costa Rica (Univeridad Empresarial de Costa Rica(UNEM) Costa Rica', 'bucr'],
  ])('%s gives %s', (name, expected) => {
    expect(makeAcronym(name)).toBe(expected);
  });
});

it('makes slugs, and numbers a clash', () => {
  expect(makeSlug('A & B College, Accra.')).toBe('a-and-b-college-accra');
  const rows = buildSchoolRows([{ name: 'A-B', category: null }, { name: 'A B', category: null }], []);
  expect(rows.map((row) => row.slug)).toEqual(['a-b', 'a-b-2']);
});

it('refuses an alias for a school that does not exist', () => {
  expect(() => buildSchoolRows([], [{ name: 'Typo University', aliases: ['tu'] }])).toThrow('Typo University');
});

describe('the real list', () => {
  const rows = buildSchoolRows(readJson('schools.json'), readJson('school-aliases.json').schools);
  const namesWith = (alias) => rows.filter((row) => row.aliases.includes(alias)).map((row) => row.name);

  it('has 318 schools with their own names and slugs (TC-06)', () => {
    expect(rows).toHaveLength(318);
    expect(new Set(rows.map((row) => row.name)).size).toBe(318);
    expect(new Set(rows.map((row) => row.slug)).size).toBe(318);
  });

  it("has every school that Home's one-tap buttons open", () => {
    for (const { label, name, slug } of POPULAR_SCHOOLS) {
      const school = rows.find((row) => row.slug === slug);
      expect(school?.name).toBe(name);
      // Typing the label finds it: an alias or the start of its name (Ashesi).
      const words = [...school.aliases, school.name.toLowerCase()];
      expect(words.some((word) => word.startsWith(label.toLowerCase()))).toBe(true);
    }
  });

  it('has the 20 well-known schools of the school field, and typing their short names finds them', () => {
    expect(new Set(WELL_KNOWN_SCHOOLS.map(([, slug]) => slug)).size).toBe(20);
    for (const [shortName, slug] of WELL_KNOWN_SCHOOLS) {
      const school = rows.find((row) => row.slug === slug);
      const words = [...school.aliases, school.name.toLowerCase()];
      expect(words.some((word) => word.startsWith(shortName.toLowerCase()))).toBe(true);
    }
  });

  it('has a real school for every logo file, and lists the well-known ones in the folder', () => {
    const folder = new URL('../../client/public/school-logos/', import.meta.url);
    const slugs = rows.map((row) => row.slug);
    const files = readdirSync(folder).filter((file) => file !== 'README.md');
    expect(files.filter((file) => !slugs.some((slug) => file === `${slug}.png`))).toEqual([]);
    const readme = readFileSync(new URL('README.md', folder), 'utf8');
    for (const [, slug] of WELL_KNOWN_SCHOOLS) {
      const { name } = rows.find((row) => row.slug === slug);
      expect(readme).toContain(`| ${name} | \`${slug}.png\` |`);
    }
  });

  it('shows every school from the first 3 letters of its name, or of a short name', () => {
    for (const row of rows) {
      for (const word of [row.name, ...row.aliases]) expect(rankSchools(rows, word.slice(0, 3))).toContain(row);
    }
  });

  it('has clean lowercase aliases', () => {
    const aliases = rows.flatMap((row) => row.aliases);
    expect(aliases.filter((alias) => !/^[a-z0-9]{2,}(-[a-z0-9]+)*$/.test(alias))).toEqual([]);
    expect(rows.filter((row) => new Set(row.aliases).size !== row.aliases.length)).toEqual([]);
  });

  it.each([
    ['knust', 'Kwame Nkrumah University of Science and Technology'],
    ['ug', 'University of Ghana'],
    ['legon', 'University of Ghana'],
    ['gctu', 'Ghana Communication Technology University'],
    ['gtuc', 'Ghana Communication Technology University'],
    ['umat', 'University of Mines and Technology'],
    ['uew', 'University of Education, Winneba'],
    ['ucc', 'University of Cape Coast'],
    ['uds', 'University for Development Studies'],
    ['upsa', 'University of Professional Studies, Accra'],
    ['gimpa', 'Ghana Institute of Management and Public Administration'],
    ['uenr', 'University of Energy and Natural Resources'],
    ['uhas', 'University of Health and Allied Science'],
    ['uesd', 'University of Environment and Sustainable Development'],
    ['unimac', 'University of Media, Arts and Communication'],
    ['aamusted', 'Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development'],
    ['ckt-utas', 'C.K. Tedam University of Technology and Applied Sciences'],
    ['ubids', 'S.D. Dombo University of Business and Integrated Development Studies'],
    ['kstu', 'Kumasi Technical University'],
    ['tatu', 'Tamale Technical University'],
  ])('finds %s (TC-01 to TC-03)', (alias, name) => {
    expect(namesWith(alias)).toContain(name);
  });

  it('shares ucc between two schools (TC-04)', () => {
    expect(namesWith('ucc')).toEqual(
      expect.arrayContaining(['University of Cape Coast', 'Unique Citizens College']),
    );
  });

  it('gives schools already in the database the same aliases, through the migrations', () => {
    const folder = new URL('./migrations/', import.meta.url);
    const sql = readdirSync(folder, { recursive: true })
      .filter((file) => file.endsWith('.sql'))
      .map((file) => readFileSync(new URL(file.replaceAll('\\', '/'), folder), 'utf8'))
      .join('\n');
    const missing = readJson('school-aliases.json').schools.filter(({ name, aliases }) => {
      const quoted = aliases.map((alias) => `'${alias}'`).join(', ');
      return !sql.includes(`('${name.replaceAll("'", "''")}', ARRAY[${quoted}])`);
    });
    expect(missing).toEqual([]);
  });

  it('matches the mock schools in the client', () => {
    const mocks = JSON.parse(readFileSync(new URL('../../client/src/mocks/data/schools.json', import.meta.url), 'utf8'));
    const real = new Map(rows.map((row) => [row.name, row]));
    for (const { name, shortName, aliases, slug } of mocks) {
      expect(real.get(name)).toMatchObject({ name, shortName, aliases, slug });
    }
  });
});
