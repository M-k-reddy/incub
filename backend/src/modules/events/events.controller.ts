import type { Request, Response } from 'express';
import type { EventsService } from './events.service';

/** HTTP adapter only: reads the request, calls the service, shapes the response. */
export function createEventsController(events: EventsService) {
  return {
    async create(req: Request, res: Response): Promise<void> {
      res.status(201).json({ event: await events.create(req.body) });
    },

    async list(_req: Request, res: Response): Promise<void> {
      res.status(200).json({ events: await events.listUpcoming() });
    },

    async search(_req: Request, res: Response): Promise<void> {
      res.status(200).json({ events: await events.search(res.locals.query) });
    },

    async update(req: Request, res: Response): Promise<void> {
      res.status(200).json({ event: await events.update(req.params.id as string, req.body) });
    },

    async addSeats(req: Request, res: Response): Promise<void> {
      res.status(200).json({ event: await events.addSeats(req.params.id as string, req.body.seats) });
    },

    async remove(req: Request, res: Response): Promise<void> {
      await events.remove(req.params.id as string);
      res.status(204).end();
    },
  };
}

export type EventsController = ReturnType<typeof createEventsController>;
