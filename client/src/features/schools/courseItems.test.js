import { expect, it } from 'vitest';

import { readTypedCourse, withNewCourse } from './courseItems';

const LISTED = { id: 1, code: 'CSC201', title: 'Data Structures' };

it.each(['CSC 201', 'csc-201', 'CSC201', ' csc \u2013 201 '])('reads %j as the listed course', (text) => {
  expect(withNewCourse([LISTED], text)).toEqual([LISTED]);
  expect(readTypedCourse([LISTED], text)).toBe(LISTED);
});

it('offers any other full code as a new course, after the ones found', () => {
  const added = { code: 'CSC2010', title: '', isNew: true };
  expect(withNewCourse([LISTED], 'CSC 201-0')).toEqual([LISTED, added]);
  expect(readTypedCourse([LISTED], 'CSC 201-0')).toEqual(added);
  expect(readTypedCourse([], 'csc 201-0')).toEqual(added); // also when the courses didn't load
});

it('takes nothing that is not a full code', () => {
  expect(withNewCourse([LISTED], 'CSC')).toEqual([LISTED]);
  for (const text of ['', 'CSC', 'networks', 'a very long course title 1']) expect(readTypedCourse([LISTED], text)).toBeNull();
});
