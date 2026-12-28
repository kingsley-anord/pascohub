import { Router } from 'express';

import { authRoutes } from '../features/auth/auth.routes.js';
import { schoolsRoutes } from '../features/schools/schools.routes.js';

// Every feature, one line each, under /api. Owner: the lead.
export const routes = Router();

routes.get('/health', (req, res) => res.json({ ok: true }));
routes.use('/auth', authRoutes);
routes.use('/schools', schoolsRoutes);
