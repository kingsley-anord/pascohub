import { Router } from 'express';

import { requireAuth } from '../../middleware/requireAuth.js';
import * as controller from './reports.controller.js';

export const reportsRoutes = Router();

reportsRoutes.post('/:id/report', requireAuth, controller.reportPaper);
