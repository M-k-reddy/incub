import { Prisma } from '@prisma/client';

/** True when a write broke a unique constraint (Prisma P2002). */
export function isUniqueViolation(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';
}

