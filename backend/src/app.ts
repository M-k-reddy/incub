import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { eventsRouter } from './modules/events/events.routes';

/**
 * Builds the Express application without binding a port,
 * so tests can drive it in-process with Supertest.
 */
export type AppOptions = {
  /** Browser origins allowed by CORS; defaults to CORS_ORIGIN from the environment. */
  corsOrigins?: string[];
};

export function createApp(options: AppOptions = {}) {
  const app = express();
  app.use(cors({ origin: options.corsOrigins ?? env.corsOrigins }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/events', eventsRouter);

  app.use(errorHandler);
  return app;
}

export const app = createApp();
