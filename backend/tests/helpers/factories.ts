import bcrypt from 'bcryptjs';
import { prisma } from '../../src/lib/prisma';

export const DEFAULT_PASSWORD = 'sup3rsecret';

let sequence = 0;

/** Inserts a user directly, bypassing the API, for tests that need one to exist. */
export async function createUser(overrides: { email?: string; role?: 'USER' | 'ADMIN'; password?: string } = {}) {
  sequence += 1;
  const password = overrides.password ?? DEFAULT_PASSWORD;
  return prisma.user.create({
    data: {
      name: `Test User ${sequence}`,
      email: overrides.email ?? `user${sequence}@example.com`,
      role: overrides.role ?? 'USER',
      passwordHash: await bcrypt.hash(password, 4),
    },
  });
}
