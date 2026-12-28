import { expect, it } from 'vitest';

import { isValidCourseCode, normaliseCourseCode } from './courseCode';

it.each(['csc 201', 'CSC-201', 'CSC201'])('normalises %j to CSC201 (TC-07)', (typed) => {
  expect(normaliseCourseCode(typed)).toBe('CSC201');
});

it('accepts 4 to 12 letters and digits only', () => {
  expect(isValidCourseCode('CSC201')).toBe(true);
  expect(isValidCourseCode('CS1')).toBe(false);
  expect(isValidCourseCode('ABCDEFGH12345')).toBe(false);
  expect(isValidCourseCode('CSC_201')).toBe(false);
});
