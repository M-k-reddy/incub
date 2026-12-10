import type { ErrorRequestHandler } from 'express';
import { AppError } from '../lib/errors';

/** express.json() marks unparseable bodies with this type. */
function isMalformedJson(err: unknown): boolean {
  return (err as { type?: string })?.type === 'entity.parse.failed';
}

/** Turns any thrown error into the API's single error shape: { error: { code, message } }. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }
  if (isMalformedJson(err)) {
    res.status(400).json({ error: { code: 'MALFORMED_JSON', message: 'Request body is not valid JSON' } });
    return;
  }
  console.error(err);
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } });
};
