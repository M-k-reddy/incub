import type { Prisma } from '@prisma/client';
import { ConflictError, NotFoundError, ValidationError } from '../../lib/errors';
import { prisma } from '../../lib/prisma';
import { isRecordNotFound, isUniqueViolation } from '../../lib/prismaErrors';
import { BookingStatus } from '../bookings/bookings.rules';
import { toCents, toEventDto, type EventDto } from './events.mapper';
import type { CreateEventInput, EventSearchFilters, UpdateEventInput } from './events.schemas';

const eventNotFound = () => new NotFoundError('EVENT_NOT_FOUND', 'Event not found');
const eventCodeTaken = (code: string) =>
  new ConflictError('EVENT_CODE_TAKEN', `An event with code ${code} already exists`);

/**
 * Runs a write and translates Prisma's constraint errors into domain errors.
 * The database is the source of truth for uniqueness, so there is no racy pre-check.
 */
async function withEventErrors<T>(code: string | undefined, write: () => Promise<T>): Promise<T> {
  try {
    return await write();
  } catch (err) {
    if (isUniqueViolation(err) && code) throw eventCodeTaken(code);
    if (isRecordNotFound(err)) throw eventNotFound();
    throw err;
  }
}

/** An event must start strictly after `now`; "now" itself is already too late to sell tickets. */
function assertStartsInFuture(startsAt: string, now: Date): void {
  if (new Date(startsAt) <= now) throw new ValidationError('startsAt: must be in the future');
}

export async function createEvent(input: CreateEventInput, now: Date): Promise<EventDto> {
  assertStartsInFuture(input.startsAt, now);
  const { price, startsAt, ...rest } = input;
  const event = await withEventErrors(input.code, () =>
    prisma.event.create({
      data: { ...rest, startsAt: new Date(startsAt), priceCents: toCents(price) },
    }),
  );
  return toEventDto(event);
}

/** Events that have not started yet: an event starting exactly `now` counts as started. */
export async function listUpcomingEvents(now: Date): Promise<EventDto[]> {
  const events = await prisma.event.findMany({
    where: { startsAt: { gt: now } },
    orderBy: { startsAt: 'asc' },
  });
  return events.map(toEventDto);
}

/**
 * Upcoming events matching every given filter, soonest first.
 * Text filters use SQLite's LIKE (behind `contains`), which is case-insensitive for ASCII.
 * Ranges are inclusive; prices arrive in rupees and are compared in paise.
 */
export async function searchEvents(filters: EventSearchFilters, now: Date): Promise<EventDto[]> {
  const where: Prisma.EventWhereInput = {
    startsAt: {
      gt: now,
      ...(filters.from && { gte: new Date(filters.from) }),
      ...(filters.to && { lte: new Date(filters.to) }),
    },
    ...(filters.name && { name: { contains: filters.name } }),
    ...(filters.venue && { venue: { contains: filters.venue } }),
    ...(filters.category && { category: filters.category }),
    ...((filters.minPrice !== undefined || filters.maxPrice !== undefined) && {
      priceCents: {
        ...(filters.minPrice !== undefined && { gte: toCents(filters.minPrice) }),
        ...(filters.maxPrice !== undefined && { lte: toCents(filters.maxPrice) }),
      },
    }),
  };
  const events = await prisma.event.findMany({ where, orderBy: { startsAt: 'asc' } });
  return events.map(toEventDto);
}

export async function updateEvent(id: string, input: UpdateEventInput, now: Date): Promise<EventDto> {
  if (input.startsAt !== undefined) assertStartsInFuture(input.startsAt, now);
  const { price, startsAt, ...rest } = input;
  const event = await withEventErrors(input.code, () =>
    prisma.event.update({
      where: { id },
      data: {
        ...rest,
        ...(price !== undefined && { priceCents: toCents(price) }),
        ...(startsAt !== undefined && { startsAt: new Date(startsAt) }),
      },
    }),
  );
  return toEventDto(event);
}

/** Atomic increment, so it composes safely with concurrent bookings and cancellations. */
export async function addSeats(id: string, seats: number): Promise<EventDto> {
  const event = await withEventErrors(undefined, () =>
    prisma.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } }),
  );
  return toEventDto(event);
}

/**
 * Deletes only when no CONFIRMED booking exists, in one statement so a booking
 * can't slip in between a check and the delete. Cancelled bookings go with it.
 */
export async function deleteEvent(id: string): Promise<void> {
  const { count } = await prisma.event.deleteMany({
    where: { id, bookings: { none: { status: BookingStatus.CONFIRMED } } },
  });
  if (count === 1) return;
  const exists = await prisma.event.count({ where: { id } });
  if (!exists) throw eventNotFound();
  throw new ConflictError('EVENT_HAS_BOOKINGS', 'This event has confirmed bookings and cannot be deleted');
}
