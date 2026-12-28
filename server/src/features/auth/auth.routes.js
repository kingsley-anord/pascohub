import { Router } from 'express';

import { authLimit } from '../../middleware/rateLimits.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import * as controller from './auth.controller.js';

export const authRoutes = Router();

authRoutes.post('/signup', authLimit, controller.signUp);
authRoutes.post('/login', authLimit, controller.logIn);
authRoutes.get('/me', requireAuth, controller.getMe);
