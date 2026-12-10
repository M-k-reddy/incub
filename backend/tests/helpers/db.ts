import { prisma } from '../../src/lib/prisma';

/** Wipes every table so each test starts from a clean, known state. */
export async function resetDb(): Promise<void> {
  const tables = await prisma.$queryRawUnsafe<{ name: string }[]>(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE '_prisma%' AND name NOT LIKE 'sqlite_%'",
  );
  for (const { name } of tables) {
    await prisma.$executeRawUnsafe(`DELETE FROM "${name}"`);
  }
}

export async function disconnectDb(): Promise<void> {
  await prisma.$disconnect();
}
