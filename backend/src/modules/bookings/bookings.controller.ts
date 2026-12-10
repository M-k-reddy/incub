import type { Request, Response } from 'express';
import type { Clock } from '../../lib/clock';
import * as bookingsService from './bookings.service';

export type BookingsControllerDeps = { clock: Clock };

export function createBookingsController({ clock }: BookingsControllerDeps) {
  return {
    async book(req: Request, res: Response): Promise<void> {
      const booking = await bookingsService.bookTickets({
        userId: req.user!.id,
        eventId: req.params.id as string,
        tickets: req.body.tickets,
        now: clock.now(),
      });
      res.status(201).json({ booking });
    },
  };
}
