import express from 'express';

/**
 * Builds the Express application without binding a port,
 * so tests can drive it in-process with Supertest.
 */
export function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  return app;
}

export const app = createApp();
