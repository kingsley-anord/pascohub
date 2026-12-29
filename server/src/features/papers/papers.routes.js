import { Router } from 'express';

import { optionalAuth, requireAuth } from '../../middleware/requireAuth.js';
import * as controller from './papers.controller.js';

export const papersRoutes = Router();

papersRoutes.get('/', controller.searchPapers);
papersRoutes.get('/:id', optionalAuth, controller.getPaper);
papersRoutes.delete('/:id', requireAuth, controller.deletePaper);
