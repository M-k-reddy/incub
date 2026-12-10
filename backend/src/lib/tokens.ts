import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export type Role = 'USER' | 'ADMIN';

/** The claims every access token carries. */
export type AccessTokenClaims = { sub: string; role: Role };

export function signAccessToken(claims: AccessTokenClaims): string {
  return jwt.sign({ role: claims.role }, env.jwtSecret, {
    subject: claims.sub,
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
}
