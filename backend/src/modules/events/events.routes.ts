import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireAdmin } from '../../middleware/requireAdmin';
import { validateBody } from '../../middleware/validate';
import * as eventsController from './events.controller';
import { createEventSchema } from './events.schemas';

export const eventsRouter = Router();

eventsRouter.post('/', authenticate, requireAdmin, validateBody(createEventSchema), eventsController.create);
