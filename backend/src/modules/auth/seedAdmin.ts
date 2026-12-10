import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma';
import { BCRYPT_ROUNDS } from './auth.service';

export type AdminCredentials = { email: string; password: string };

/**
 * Ensures exactly one ADMIN account exists for `email`. Safe to run repeatedly:
 * an existing account is promoted to ADMIN and keeps its current password.
 */
export async function seedAdmin({ email, password }: AdminCredentials): Promise<void> {
  const normalisedEmail = email.trim().toLowerCase();
  await prisma.user.upsert({
    where: { email: normalisedEmail },
    create: {
      name: 'Admin',
      email: normalisedEmail,
      role: 'ADMIN',
      passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
    },
    update: { role: 'ADMIN' },
  });
}
