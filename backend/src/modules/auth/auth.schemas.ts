import { z } from 'zod';

export const MIN_PASSWORD_LENGTH = 8;

export const registerSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email().trim().toLowerCase(),
  password: z.string().min(MIN_PASSWORD_LENGTH),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1),
  password: z.string().min(1),
});

export type LoginInput = z.infer<typeof loginSchema>;
