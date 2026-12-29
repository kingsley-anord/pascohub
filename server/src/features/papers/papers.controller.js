import { z } from 'zod';

import { courseCode, optional, year } from '../../lib/paperFields.js';
import { validate } from '../../lib/validate.js';
import * as service from './papers.service.js';

const MAX_PAGE = 100_000;

const searchQuery = z.object({
  school: optional(z.string('Pick one school.')),
  course: optional(courseCode),
  year: optional(year),
  semester: optional(z.enum(['FIRST', 'SECOND', 'THIRD'], 'Pick a semester.')), // THIRD: older papers have it,
  sort: optional(z.enum(['newest', 'top'], 'Sort by newest or top.')),
  page: optional(z.coerce.number('Page must be 1 or more.').int().min(1, 'Page must be 1 or more.').max(MAX_PAGE)),
});

export async function searchPapers(req, res) {
  res.json(await service.searchPapers(validate(searchQuery, req.query)));
}

export async function getPaper(req, res) {
  res.json({ paper: await service.getPaper(req.params.id, req.user) });
}

export async function deletePaper(req, res) {
  await service.deletePaper(req.params.id, req.user);
  res.status(204).end();
}
