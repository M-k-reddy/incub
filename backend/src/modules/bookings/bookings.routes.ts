import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { validateBody } from '../../middleware/validate';
import type { BookingsController } from './bookings.controller';
import { bookTicketsSchema } from './bookings.schemas';

/** Mounted at /api: booking routes span /events/:id/book and /bookings/*. */
export function createBookingsRouter(controller: BookingsController): Router {
  const router = Router();

  router.post('/events/:id/book', authenticate, validateBody(bookTicketsSchema), controller.book);
  router.get('/bookings/me', authenticate, controller.listMine);
  router.post('/bookings/:id/cancel', authenticate, controller.cancel);

  return router;
}
