import { Router } from 'express';

import * as controller from './users.controller.js';

export const usersRoutes = Router();

usersRoutes.get('/:nickname', controller.getProfile);
