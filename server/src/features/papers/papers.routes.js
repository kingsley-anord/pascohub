import { Router } from 'express';

import { optionalAuth } from '../../middleware/requireAuth.js';
import * as controller from './papers.controller.js';

export const papersRoutes = Router();

papersRoutes.get('/', controller.searchPapers);
papersRoutes.get('/:id', optionalAuth, controller.getPaper);
