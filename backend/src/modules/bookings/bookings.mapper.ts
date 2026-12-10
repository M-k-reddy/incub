import type { Booking } from '@prisma/client';

export type BookingDto = {
  id: string;
  eventId: string;
  userId: string;
  tickets: number;
  totalPrice: number;
  status: string;
  bookedAt: string;
  cancelledAt: string | null;
};

export function toBookingDto(booking: Booking): BookingDto {
  return {
    id: booking.id,
    eventId: booking.eventId,
    userId: booking.userId,
    tickets: booking.tickets,
    totalPrice: booking.totalPriceCents / 100,
    status: booking.status,
    bookedAt: booking.bookedAt.toISOString(),
    cancelledAt: booking.cancelledAt?.toISOString() ?? null,
  };
}
