import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import * as eventsController from './events.controller';

export const eventsRouter = Router();

eventsRouter.post('/', authenticate, eventsController.create);
