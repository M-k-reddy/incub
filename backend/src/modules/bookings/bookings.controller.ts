import type { Request, Response } from 'express';
import type { BookingsService } from './bookings.service';

/** HTTP adapter only: reads the request, calls the service, shapes the response. */
export function createBookingsController(bookings: BookingsService) {
  return {
    async book(req: Request, res: Response): Promise<void> {
      const booking = await bookings.book(req.user!.id, req.params.id as string, req.body.tickets);
      res.status(201).json({ booking });
    },

    async listMine(req: Request, res: Response): Promise<void> {
      res.status(200).json({ bookings: await bookings.listForUser(req.user!.id) });
    },

    async cancel(req: Request, res: Response): Promise<void> {
      res.status(200).json({ booking: await bookings.cancel(req.user!.id, req.params.id as string) });
    },
  };
}

export type BookingsController = ReturnType<typeof createBookingsController>;
