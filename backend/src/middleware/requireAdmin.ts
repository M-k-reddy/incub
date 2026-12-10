import type { RequestHandler } from 'express';
import { ForbiddenError } from '../lib/errors';

export const requireAdmin: RequestHandler = () => {
  throw new ForbiddenError('Admin access is required');
};
