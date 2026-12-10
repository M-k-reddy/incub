import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma';
import { signAccessToken, type Role } from '../../lib/tokens';
import { ConflictError, UnauthorizedError } from '../../lib/errors';
import { isUniqueViolation } from '../../lib/prismaErrors';
import type { LoginInput, RegisterInput } from './auth.schemas';

export const BCRYPT_ROUNDS = 10;
const INVALID_CREDENTIALS_MESSAGE = 'Email or password is incorrect';
// Compared against when the email is unknown, so both failure paths cost one bcrypt check
// and response timing doesn't reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('timing-equaliser', BCRYPT_ROUNDS);

export type PublicUser = { id: string; name: string; email: string; role: string };

function toPublicUser(user: PublicUser): PublicUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

/** Creates a USER account. Role is never taken from input. */
export async function register(input: RegisterInput): Promise<PublicUser> {
  const emailTaken = () => new ConflictError('EMAIL_TAKEN', 'An account with this email already exists');

  // Fast path for the common case; the unique index below is the real guarantee.
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw emailTaken();

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  try {
    const user = await prisma.user.create({
      data: { name: input.name, email: input.email, passwordHash },
    });
    return toPublicUser(user);
  } catch (err) {
    if (isUniqueViolation(err)) throw emailTaken();
    throw err;
  }
}

/** Verifies credentials and issues a signed JWT for the user. */
export async function login(input: LoginInput): Promise<{ token: string; user: PublicUser }> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const passwordMatches = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !passwordMatches) {
    throw new UnauthorizedError('INVALID_CREDENTIALS', INVALID_CREDENTIALS_MESSAGE);
  }
  const token = signAccessToken({ sub: user.id, role: user.role as Role });
  return { token, user: toPublicUser(user) };
}
