import { Router } from 'express';

import * as controller from './schools.controller.js';

export const schoolsRoutes = Router();

schoolsRoutes.get('/', controller.listSchools);
schoolsRoutes.get('/:slug/courses', controller.listCourses);
