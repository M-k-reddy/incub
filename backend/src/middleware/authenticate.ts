import type { RequestHandler } from 'express';
import { TokenExpiredError } from 'jsonwebtoken';
import { UnauthorizedError } from '../lib/errors';
import { verifyAccessToken, type Role } from '../lib/tokens';

export type AuthUser = { id: string; role: Role };

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by `authenticate` once the bearer token is verified. */
      user?: AuthUser;
    }
  }
}

const missingToken = () => new UnauthorizedError('UNAUTHENTICATED', 'Authentication token is missing');
const invalidToken = () => new UnauthorizedError('INVALID_TOKEN', 'Authentication token is invalid');
const expiredToken = () => new UnauthorizedError('TOKEN_EXPIRED', 'Authentication token has expired');

/** Pulls the token out of an `Authorization: Bearer <token>` header. */
function extractBearerToken(header: string): string {
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw invalidToken();
  return token;
}

/** Rejects the request unless it carries a valid, unexpired JWT; exposes the caller as req.user. */
export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header) throw missingToken();

  const token = extractBearerToken(header);
  try {
    const claims = verifyAccessToken(token);
    req.user = { id: claims.sub, role: claims.role };
  } catch (err) {
    throw err instanceof TokenExpiredError ? expiredToken() : invalidToken();
  }
  next();
};
