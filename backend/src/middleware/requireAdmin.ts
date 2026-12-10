import type { RequestHandler } from 'express';
import { ForbiddenError } from '../lib/errors';

/** Must run after `authenticate`; only ADMIN users may continue. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'ADMIN') {
    throw new ForbiddenError('Admin access is required');
  }
  next();
};
