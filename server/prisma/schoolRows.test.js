import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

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

  it('has clean lowercase aliases', () => {
    const aliases = rows.flatMap((row) => row.aliases);
    expect(aliases.filter((alias) => !/^[a-z0-9]{2,}$/.test(alias))).toEqual([]);
  });

  it.each([
    ['knust', 'Kwame Nkrumah University of Science and Technology'],
    ['ug', 'University of Ghana'],
    ['legon', 'University of Ghana'],
    ['gctu', 'Ghana Communication Technology University'],
    ['gtuc', 'Ghana Communication Technology University'],
  ])('finds %s (TC-01 to TC-03)', (alias, name) => {
    expect(namesWith(alias)).toContain(name);
  });

  it('shares ucc between two schools (TC-04)', () => {
    expect(namesWith('ucc')).toEqual(
      expect.arrayContaining(['University of Cape Coast', 'Unique Citizens College']),
    );
  });
});
