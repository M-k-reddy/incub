import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { createBookingsController, type BookingsControllerDeps } from './bookings.controller';

/** Mounted at /api: booking routes span /events/:id/book and /bookings/*. */
export function createBookingsRouter(deps: BookingsControllerDeps): Router {
  const controller = createBookingsController(deps);
  const router = Router();

  router.post('/events/:id/book', authenticate, controller.book);

  return router;
}
