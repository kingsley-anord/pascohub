import { expect, it } from 'vitest';

import { getYears, readFilters, writeFilters } from './searchParams';

const read = (text) => readFilters(new URLSearchParams(text));
const DEFAULTS = { school: '', course: '', year: '', semester: '', sort: 'newest', page: 1 };

it('reads every filter from the address, and writes the same address back', () => {
  const address = 'school=ug&course=CSM281&year=2024&semester=FIRST&sort=top&page=2';
  const filters = { school: 'ug', course: 'CSM281', year: '2024', semester: 'FIRST', sort: 'top', page: 2 };
  expect(read(address)).toEqual(filters);
  expect(writeFilters(filters).toString()).toBe(address);
});

it('tidies the course code, and keeps defaults out of the address', () => {
  expect(read('school=ug&course=csm-281').course).toBe('CSM281');
  expect(read('')).toEqual(DEFAULTS);
  expect(writeFilters({ ...DEFAULTS, school: 'ug' }).toString()).toBe('school=ug');
});

it.each(['course=a', 'year=1999', 'year=abc', `year=${Number(getYears()[0]) + 1}`, 'semester=toString', 'semester=THIRD', 'sort=oldest', 'page=0', 'page=1.5', 'page=-2', 'page=x', 'page=999999'])(
  'ignores %s, which the API would refuse',
  (text) => expect(read(text)).toEqual(DEFAULTS),
);
