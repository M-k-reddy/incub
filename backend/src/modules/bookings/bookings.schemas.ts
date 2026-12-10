import { z } from 'zod';

export const bookTicketsSchema = z.object({ tickets: z.number().int().min(1) });
