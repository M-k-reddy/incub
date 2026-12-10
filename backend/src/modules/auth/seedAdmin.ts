import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma';

export type AdminCredentials = { email: string; password: string };

export async function seedAdmin({ email, password }: AdminCredentials): Promise<void> {
  await prisma.user.upsert({
    where: { email },
    create: { name: 'Admin', email, role: 'ADMIN', passwordHash: await bcrypt.hash(password, 10) },
    update: { role: 'ADMIN' },
  });
}
