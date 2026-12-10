import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireAdmin } from '../../middleware/requireAdmin';
import * as eventsController from './events.controller';

export const eventsRouter = Router();

eventsRouter.post('/', authenticate, requireAdmin, eventsController.create);
