import type { Request, Response } from 'express';
import type { Clock } from '../../lib/clock';
import * as eventsService from './events.service';

export type EventsControllerDeps = { clock: Clock };

export function createEventsController({ clock }: EventsControllerDeps) {
  return {
    async create(req: Request, res: Response): Promise<void> {
      const event = await eventsService.createEvent(req.body, clock.now());
      res.status(201).json({ event });
    },

    async list(_req: Request, res: Response): Promise<void> {
      const events = await eventsService.listUpcomingEvents(clock.now());
      res.status(200).json({ events });
    },

    async search(req: Request, res: Response): Promise<void> {
      const events = await eventsService.searchEvents(res.locals.query, clock.now());
      res.status(200).json({ events });
    },

    async update(req: Request, res: Response): Promise<void> {
      const event = await eventsService.updateEvent(req.params.id as string, req.body, clock.now());
      res.status(200).json({ event });
    },

    async addSeats(req: Request, res: Response): Promise<void> {
      const event = await eventsService.addSeats(req.params.id as string, req.body.seats);
      res.status(200).json({ event });
    },

    async remove(req: Request, res: Response): Promise<void> {
      await eventsService.deleteEvent(req.params.id as string);
      res.status(204).end();
    },
  };
}
