import { describe, expect, it } from 'vitest';

import schools from '@/mocks/data/schools.json';

import { normaliseSchoolText, rankSchools } from './rankSchools';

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
    expect(namesFor('ucc')).toEqual(['Unique Citizens College', 'University of Cape Coast']);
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

  it('shows at most 8, and nothing for empty or unknown text', () => {
    expect(namesFor('u')).toHaveLength(8);
    expect(namesFor('  ')).toEqual([]);
    expect(namesFor('zzz')).toEqual([]);
  });
});
