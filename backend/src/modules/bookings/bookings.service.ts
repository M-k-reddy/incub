import { NotFoundError } from '../../lib/errors';
import { prisma } from '../../lib/prisma';
import { alreadyCancelled, assertCancellable, BookingStatus, bookingRejection, totalPriceCents } from './bookings.rules';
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
    if (count === 0) throw bookingRejection(event, now);
    return tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPriceCents: totalPriceCents(event, tickets),
        status: BookingStatus.CONFIRMED,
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
    const existing = await tx.booking.findUnique({ where: { id: bookingId }, include: { event: true } });
    if (!existing) throw new NotFoundError('BOOKING_NOT_FOUND', 'Booking not found');
    assertCancellable(existing, userId, now);
    // Conditional on CONFIRMED, so a second (or concurrent) cancel can't return the seats again.
    const { count } = await tx.booking.updateMany({
      where: { id: bookingId, status: BookingStatus.CONFIRMED },
      data: { status: BookingStatus.CANCELLED, cancelledAt: now },
    });
    if (count === 0) throw alreadyCancelled();
    await tx.event.update({
      where: { id: existing.eventId },
      data: { seatsAvailable: { increment: existing.tickets } },
    });
    return tx.booking.findUniqueOrThrow({ where: { id: bookingId } });
  });
  return toBookingDto(booking);
}
