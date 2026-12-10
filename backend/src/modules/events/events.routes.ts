import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireAdmin } from '../../middleware/requireAdmin';
import { validateBody, validateQuery } from '../../middleware/validate';
import { createEventsController, type EventsControllerDeps } from './events.controller';
import { addSeatsSchema, createEventSchema, searchEventsSchema, updateEventSchema } from './events.schemas';

/** Middleware chain for routes only admins may call. */
const adminOnly = [authenticate, requireAdmin];

export function createEventsRouter(deps: EventsControllerDeps): Router {
  const controller = createEventsController(deps);
  const router = Router();

  router.get('/', authenticate, controller.list);
  // Must stay above any GET '/:id' so "search" is never read as an id.
  router.get('/search', authenticate, validateQuery(searchEventsSchema), controller.search);
  router.post('/', ...adminOnly, validateBody(createEventSchema), controller.create);
  router.put('/:id', ...adminOnly, validateBody(updateEventSchema), controller.update);
  router.post('/:id/add-seats', ...adminOnly, validateBody(addSeatsSchema), controller.addSeats);
  router.delete('/:id', ...adminOnly, controller.remove);

  return router;
}
