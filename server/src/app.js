import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config/env.js';
import { TRUSTED_PROXIES } from './config/trustedProxies.js';
import { handleError, notFound } from './middleware/errors.js';
import { routes } from './routes/index.js';

export const app = express();

app.set('trust proxy', TRUSTED_PROXIES);

app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json({ limit: '100kb' }));

// Answers can hold one person's data, so no browser or proxy keeps a copy.
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use('/api', routes);

app.use(notFound);
app.use(handleError);
