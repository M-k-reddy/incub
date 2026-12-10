import { ConflictError, ForbiddenError, NotFoundError } from '../../lib/errors';
import { prisma } from '../../lib/prisma';
import { toBookingDto, toBookingWithEventDto, type BookingDto, type BookingWithEventDto } from './bookings.mapper';

export type BookTicketsCommand = { userId: string; eventId: string; tickets: number; now: Date };

export async function bookTickets({ userId, eventId, tickets, now }: BookTicketsCommand): Promise<BookingDto> {
  const booking = await prisma.$transaction(async (tx) => {
    // Conditional decrement: the seat check and the write are one statement, so two
    // requests can never both take the last seats (no read-then-write gap).
    const { count } = await tx.event.updateMany({
      where: { id: eventId, startsAt: { gt: now }, seatsAvailable: { gte: tickets } },
      data: { seatsAvailable: { decrement: tickets } },
    });
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundError('EVENT_NOT_FOUND', 'Event not found');
    if (count === 0 && event.startsAt <= now) {
      throw new ConflictError('EVENT_STARTED', 'Bookings close when the event starts');
    }
    if (count === 0 && event.seatsAvailable === 0) {
      throw new ConflictError('SOLD_OUT', 'This event is sold out');
    }
    if (count === 0) {
      throw new ConflictError('NOT_ENOUGH_SEATS', `Only ${event.seatsAvailable} seats left for this event`);
    }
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

export async function listBookingsForUser(userId: string): Promise<BookingWithEventDto[]> {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookedAt: 'desc' },
  });
  return bookings.map(toBookingWithEventDto);
}

export type CancelBookingCommand = { userId: string; bookingId: string; now: Date };

export async function cancelBooking({ userId, bookingId, now }: CancelBookingCommand): Promise<BookingDto> {
  const booking = await prisma.$transaction(async (tx) => {
    const existing = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!existing) throw new NotFoundError('BOOKING_NOT_FOUND', 'Booking not found');
    if (existing.userId !== userId) throw new ForbiddenError('You can only cancel your own bookings');
    const cancelled = await tx.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED', cancelledAt: now },
    });
    await tx.event.update({
      where: { id: cancelled.eventId },
      data: { seatsAvailable: { increment: cancelled.tickets } },
    });
    return cancelled;
  });
  return toBookingDto(booking);
}
