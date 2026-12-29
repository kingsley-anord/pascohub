import { Router } from 'express';

import { requireAuth } from '../../middleware/requireAuth.js';
import { checkFiles, receiveFiles } from '../../middleware/upload.js';
import * as controller from './upload.controller.js';

export const uploadRoutes = Router();

uploadRoutes.post('/', requireAuth, controller.limitUploads, receiveFiles, checkFiles, controller.createPaper);
