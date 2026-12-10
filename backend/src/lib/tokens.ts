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

/** Verifies signature and expiry; throws if the token is invalid. */
export function verifyAccessToken(token: string): AccessTokenClaims {
  const payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
  return { sub: payload.sub as string, role: payload.role as Role };
}
