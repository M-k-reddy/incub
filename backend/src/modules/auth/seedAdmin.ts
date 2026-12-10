import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma';

export type AdminCredentials = { email: string; password: string };

export async function seedAdmin({ email, password }: AdminCredentials): Promise<void> {
  await prisma.user.create({
    data: { name: 'Admin', email, role: 'ADMIN', passwordHash: await bcrypt.hash(password, 10) },
  });
}
