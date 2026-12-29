import { z } from 'zod';

import { courseCode, optional, semester, year } from '../../lib/paperFields.js';
import { validate } from '../../lib/validate.js';
import * as service from './upload.service.js';

const MAX_ID = 2_147_483_647; // the largest whole number the database column holds
const LEVELS = [100, 200, 300, 400, 500, 600, 700, 800, 900];

const paperBody = z.object({
  schoolId: z.coerce.number('Pick a school from the list.').int().min(1).max(MAX_ID),
  courseCode,
  courseTitle: z
    .string('Enter the course title.')
    .trim()
    .min(1, 'Enter the course title.')
    .max(150, 'Use at most 150 letters.'),
  year,
  semester,
  examType: z.enum(['MIDSEM', 'END_OF_SEM', 'RESIT', 'OTHER'], 'Pick an exam type.'),
  level: optional(
    z.coerce.number().refine((level) => LEVELS.includes(level), 'Level must be 100, 200 and so on, up to 900.'),
  ),
  lecturer: optional(z.string('Enter one name.').trim().max(100, 'Use at most 100 letters.')),
});

/** Before the files are read, so a refused upload costs nothing. */
export async function limitUploads(req, res, next) {
  await service.refuseOverLimit(req.user.id);
  next();
}

export async function createPaper(req, res) {
  const details = validate(paperBody, req.body);
  res.status(201).json({ paper: await service.createPaper(req.user, details, req.files) });
}
