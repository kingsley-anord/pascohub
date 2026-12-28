import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config/env.js';
import { handleError, notFound } from './middleware/errors.js';
import { routes } from './routes/index.js';

export const app = express();

// Render sits in front of the server. Without this, the rate limits see every visitor as one address.
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json({ limit: '100kb' }));

app.use('/api', routes);

app.use(notFound);
app.use(handleError);
