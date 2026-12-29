import { z } from 'zod';

import { optional } from '../../lib/paperFields.js';
import { validate } from '../../lib/validate.js';
import * as service from './reports.service.js';

// D-028
const REASONS = ['WRONG_DETAILS', 'UNREADABLE', 'NOT_A_PAST_QUESTION', 'PERSONAL_DATA', 'OFFENSIVE', 'OTHER'];

const reportBody = z.object({
  reason: z.enum(REASONS, 'Pick a reason.'),
  note: optional(z.string('Write the note as text.').trim().max(200, 'Use at most 200 letters.')),
});

export async function reportPaper(req, res) {
  res.json(await service.reportPaper(req.params.id, req.user, validate(reportBody, req.body)));
}
