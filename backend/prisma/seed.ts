import { prisma } from '../src/lib/prisma';
import { seedAdmin } from '../src/modules/auth/seedAdmin';

/** Entry point for `npm run db:seed` / `prisma db seed`. Reads the admin from env. */
async function main(): Promise<void> {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set to seed the admin account');
  }
  await seedAdmin({ email, password });
  console.log(`Admin account ready: ${email.trim().toLowerCase()}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
