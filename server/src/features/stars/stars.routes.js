import { Router } from 'express';

import { requireAuth } from '../../middleware/requireAuth.js';
import * as controller from './stars.controller.js';

export const starsRoutes = Router();

starsRoutes.post('/:id/view', requireAuth, controller.recordView);
starsRoutes.post('/:id/vote', requireAuth, controller.toggleVote);
