import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireAdmin } from '../../middleware/requireAdmin';
import { validateBody } from '../../middleware/validate';
import * as eventsController from './events.controller';
import { createEventSchema } from './events.schemas';

/** Middleware chain for routes only admins may call. */
const adminOnly = [authenticate, requireAdmin];

export const eventsRouter = Router();

eventsRouter.post('/', ...adminOnly, validateBody(createEventSchema), eventsController.create);
