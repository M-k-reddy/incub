import jwt from 'jsonwebtoken';

const secret = () => process.env.JWT_SECRET as string;

/** A valid bearer header for a user with the given role. */
export function bearerFor(sub: string, role: 'USER' | 'ADMIN' = 'USER', expiresIn = '1h'): string {
  const token = jwt.sign({ role }, secret(), { subject: sub, expiresIn } as jwt.SignOptions);
  return `Bearer ${token}`;
}
