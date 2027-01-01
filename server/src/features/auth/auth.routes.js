import { Router } from 'express';

import { signUpLimit } from '../../middleware/rateLimits.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import * as controller from './auth.controller.js';

export const authRoutes = Router();

authRoutes.post('/signup', signUpLimit, controller.signUp);
authRoutes.post('/login', controller.logIn);
authRoutes.get('/me', requireAuth, controller.getMe);
authRoutes.post('/change-password', requireAuth, controller.changePassword);
