import { describe, expect, it } from 'vitest';

import schools from '@/mocks/data/schools.json';

import { normaliseSchoolText, rankSchools } from './rankSchools';
import { describeSchool, pickWellKnown } from './wellKnownSchools';

const namesFor = (text) => rankSchools(schools, text).map((school) => school.name);

describe('normaliseSchoolText', () => {
  it.each([
    ['K.N.U.S.T', 'knust'],
    ['  University of   Education, Winneba ', 'university of education winneba'],
    ['Cape-Coast', 'cape coast'],
  ])('turns %j into %j', (typed, expected) => {
    expect(normaliseSchoolText(typed)).toBe(expected);
  });
});

describe('rankSchools', () => {
  it.each([
    ['knust', 'Kwame Nkrumah University of Science and Technology'],
    ['K.N.U.S.T', 'Kwame Nkrumah University of Science and Technology'],
    ['ug', 'University of Ghana'],
    ['legon', 'University of Ghana'],
    ['gctu', 'Ghana Communication Technology University'],
    ['gtuc', 'Ghana Communication Technology University'],
    ['umat', 'University of Mines and Technology'],
    ['UMaT', 'University of Mines and Technology'],
    ['ckt-utas', 'C.K. Tedam University of Technology and Applied Sciences'],
    ['cktutas', 'C.K. Tedam University of Technology and Applied Sciences'],
    ['kstu', 'Kumasi Technical University'],
  ])('puts the right school first for %j (TC-01 to TC-03)', (typed, expected) => {
    expect(namesFor(typed)[0]).toBe(expected);
  });

  it('shows every school that shares an alias (TC-04)', () => {
    expect(namesFor('ucc')).toEqual(['University of Cape Coast', 'Unique Citizens College']);
  });

  it('puts a name that starts with the text before a word that does', () => {
    expect(namesFor('cape')).toEqual(['Cape Coast Technical University', 'University of Cape Coast']);
  });

  it('matches the middle of a word last', () => {
    expect(namesFor('eneba')).toEqual([]);
    expect(namesFor('inneba')).toEqual(['University of Education, Winneba']);
  });

  it('puts an exact short name first', () => {
    const rows = [
      { name: 'Abc College', shortName: null, aliases: [] },
      { name: 'Zed University', shortName: 'ABC', aliases: [] },
    ];
    expect(rankSchools(rows, 'abc').map((school) => school.name)).toEqual(['Zed University', 'Abc College']);
  });

  it.each([
    ['kn', 'Kwame Nkrumah University of Science and Technology'],
    ['knu', 'Kwame Nkrumah University of Science and Technology'],
    ['gc', 'Ghana Communication Technology University'],
    ['upsa', 'University of Professional Studies, Accra'],
    ['gim', 'Ghana Institute of Management and Public Administration'],
    ['ash', 'Ashesi University'],
  ])('finds a school from the first letters of its short name or name: %j', (typed, expected) => {
    expect(namesFor(typed)[0]).toBe(expected);
  });

  it('shows every match, not only the first few, and nothing for empty or unknown text', () => {
    const many = Array.from({ length: 60 }, (_, index) => ({ name: `Sample College ${index}`, shortName: null, aliases: [], slug: `s${index}` }));
    expect(rankSchools(many, 'sam')).toHaveLength(60);
    expect(namesFor('  ')).toEqual([]);
    expect(namesFor('zzz')).toEqual([]);
  });
});

it('has 20 well-known schools to start with, each with its short name', () => {
  const labels = pickWellKnown(schools).map(describeSchool);
  expect(labels).toHaveLength(20);
  expect(labels.slice(0, 2)).toEqual([
    'University of Ghana (UG)',
    'Kwame Nkrumah University of Science and Technology (KNUST)',
  ]);
  expect(labels.at(-1)).toBe('Ashesi University');
  expect(describeSchool({ name: 'Unique Citizens College', shortName: null, slug: 'x' })).toBe('Unique Citizens College');
  expect(pickWellKnown([])).toEqual([]);
});
