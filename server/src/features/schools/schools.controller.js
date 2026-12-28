import { z } from 'zod';

import { validate } from '../../lib/validate.js';
import * as service from './schools.service.js';

const courseQuery = z.object({
  q: z.string('Search with one piece of text.').trim().max(100, 'Search with at most 100 letters.').default(''),
});

export async function listSchools(req, res) {
  res.json({ items: await service.getSchools() });
}

export async function listCourses(req, res) {
  const { q } = validate(courseQuery, req.query);
  res.json({ items: await service.getCourses(req.params.slug, q) });
}
