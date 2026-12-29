import { z } from 'zod';

import { isValidCourseCode, normaliseCourseCode } from './courseCode.js';

const FIRST_YEAR = 2000;

// The checks that uploading and searching share.

export const courseCode = z
  .string('Enter the course code.')
  .transform(normaliseCourseCode)
  .refine(isValidCourseCode, 'Use 4 to 12 letters and digits, like CSC201.');

const isPaperYear = (year) => Number.isInteger(year) && year >= FIRST_YEAR && year <= new Date().getFullYear();

/** From 2000 to the current year (FR-UPL-02). */
export const year = z.preprocess(
  Number,
  z.unknown().refine(isPaperYear, { error: () => `Year must be between ${FIRST_YEAR} and ${new Date().getFullYear()}.` }),
);

export const semester = z.enum(['FIRST', 'SECOND', 'THIRD'], 'Pick a semester.');

/** An optional field. Forms and links send '' for one that was left empty. */
export const optional = (schema) => z.preprocess((value) => (value === '' ? undefined : value), schema.optional());
