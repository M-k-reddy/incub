import { Router } from 'express';
import * as eventsController from './events.controller';

export const eventsRouter = Router();

eventsRouter.post('/', eventsController.create);
