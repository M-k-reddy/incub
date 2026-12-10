import { prisma } from '../../lib/prisma';
import { toBookingDto, type BookingDto } from './bookings.mapper';

export type BookTicketsCommand = { userId: string; eventId: string; tickets: number; now: Date };

export async function bookTickets({ userId, eventId, tickets, now }: BookTicketsCommand): Promise<BookingDto> {
  const booking = await prisma.$transaction(async (tx) => {
    const event = await tx.event.update({
      where: { id: eventId },
      data: { seatsAvailable: { decrement: tickets } },
    });
    return tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPriceCents: event.priceCents * tickets,
        status: 'CONFIRMED',
        bookedAt: now,
      },
    });
  });
  return toBookingDto(booking);
}
