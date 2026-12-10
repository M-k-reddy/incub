import type { RequestHandler } from 'express';
import { UnauthorizedError } from '../lib/errors';
import { verifyAccessToken, type Role } from '../lib/tokens';

export type AuthUser = { id: string; role: Role };

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const authenticate: RequestHandler = (req, _res, next) => {
  if (!req.headers.authorization) {
    throw new UnauthorizedError('UNAUTHENTICATED', 'Authentication token is missing');
  }
  const token = req.headers.authorization.replace(/^Bearer /, '');
  const claims = verifyAccessToken(token);
  req.user = { id: claims.sub, role: claims.role };
  next();
};
