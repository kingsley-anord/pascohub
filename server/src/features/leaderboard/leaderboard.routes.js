import { Router } from 'express';

import * as controller from './leaderboard.controller.js';

export const leaderboardRoutes = Router();

leaderboardRoutes.get('/', controller.getLeaderboard);
