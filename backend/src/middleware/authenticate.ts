import type { RequestHandler } from 'express';
import { TokenExpiredError } from 'jsonwebtoken';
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
  const header = req.headers.authorization;
  if (!header) {
    throw new UnauthorizedError('UNAUTHENTICATED', 'Authentication token is missing');
  }
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new UnauthorizedError('INVALID_TOKEN', 'Authentication token is invalid');
  }
  try {
    const claims = verifyAccessToken(token);
    req.user = { id: claims.sub, role: claims.role };
  } catch (err) {
    if (err instanceof TokenExpiredError) {
      throw new UnauthorizedError('TOKEN_EXPIRED', 'Authentication token has expired');
    }
    throw new UnauthorizedError('INVALID_TOKEN', 'Authentication token is invalid');
  }
  next();
};
