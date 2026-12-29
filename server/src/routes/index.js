import { Router } from 'express';

import { authRoutes } from '../features/auth/auth.routes.js';
import { papersRoutes } from '../features/papers/papers.routes.js';
import { schoolsRoutes } from '../features/schools/schools.routes.js';
import { starsRoutes } from '../features/stars/stars.routes.js';
import { uploadRoutes } from '../features/upload/upload.routes.js';

// Every feature, one line each, under /api. Owner: the lead.
export const routes = Router();

routes.get('/health', (req, res) => res.json({ ok: true }));
routes.use('/auth', authRoutes);
routes.use('/schools', schoolsRoutes);
routes.use('/papers', papersRoutes);
routes.use('/papers', uploadRoutes);
routes.use('/papers', starsRoutes);
