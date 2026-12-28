import { rateLimit } from 'express-rate-limit';

import { AppError } from '../lib/AppError.js';

/** Sign up and log in together: 10 tries per 15 minutes per IP address (FR-AUTH-06). */
export const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new AppError('RATE_LIMITED', 429, 'Too many tries. Wait 15 minutes, then try again.')),
});
