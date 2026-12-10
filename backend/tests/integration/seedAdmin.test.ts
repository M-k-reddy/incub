import bcrypt from 'bcryptjs';
import { prisma } from '../../src/lib/prisma';
import { seedAdmin } from '../../src/modules/auth/seedAdmin';
import { disconnectDb, resetDb } from '../helpers/db';

const credentials = { email: 'admin@example.com', password: 'admin-pass-123' };

describe('seedAdmin', () => {
  beforeEach(resetDb);
  afterAll(disconnectDb);

  it('creates an ADMIN with a hashed password', async () => {
    await seedAdmin(credentials);

    const admin = await prisma.user.findUniqueOrThrow({ where: { email: credentials.email } });
    expect(admin.role).toBe('ADMIN');
    expect(await bcrypt.compare(credentials.password, admin.passwordHash)).toBe(true);
  });

  it('is safe to run twice: still exactly one admin account', async () => {
    await seedAdmin(credentials);
    await seedAdmin(credentials);

    expect(await prisma.user.count({ where: { email: credentials.email } })).toBe(1);
  });

  it('promotes an existing USER with the admin email to ADMIN', async () => {
    await prisma.user.create({
      data: { name: 'Early Bird', email: credentials.email, passwordHash: 'x', role: 'USER' },
    });

    await seedAdmin(credentials);

    const admin = await prisma.user.findUniqueOrThrow({ where: { email: credentials.email } });
    expect(admin.role).toBe('ADMIN');
  });
});
