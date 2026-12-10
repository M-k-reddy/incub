import { ConflictError, NotFoundError } from '../../lib/errors';
import { prisma } from '../../lib/prisma';
import { isRecordNotFound, isUniqueViolation } from '../../lib/prismaErrors';
import type { CreateEventInput, UpdateEventInput } from './events.schemas';
import { toCents, toEventDto, type EventDto } from './events.mapper';

const eventCodeTaken = (code: string) =>
  new ConflictError('EVENT_CODE_TAKEN', `An event with code ${code} already exists`);

export async function createEvent(input: CreateEventInput): Promise<EventDto> {
  try {
    return await insertEvent(input);
  } catch (err) {
    if (isUniqueViolation(err)) throw eventCodeTaken(input.code);
    throw err;
  }
}

async function insertEvent(input: CreateEventInput): Promise<EventDto> {
  const event = await prisma.event.create({
    data: {
      code: input.code,
      name: input.name,
      venue: input.venue,
      category: input.category,
      startsAt: new Date(input.startsAt),
      priceCents: toCents(input.price),
      seatsAvailable: input.seatsAvailable,
    },
  });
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

export async function updateEvent(id: string, input: UpdateEventInput): Promise<EventDto> {
  const { price, startsAt, ...rest } = input;
  try {
    const event = await prisma.event.update({
      where: { id },
      data: {
        ...rest,
        ...(price !== undefined && { priceCents: toCents(price) }),
        ...(startsAt !== undefined && { startsAt: new Date(startsAt) }),
      },
    });
    return toEventDto(event);
  } catch (err) {
    if (isUniqueViolation(err) && input.code) throw eventCodeTaken(input.code);
    if (isRecordNotFound(err)) throw new NotFoundError('EVENT_NOT_FOUND', 'Event not found');
    throw err;
  }
}

export async function deleteEvent(id: string): Promise<void> {
  try {
    await prisma.event.delete({ where: { id } });
  } catch (err) {
    if (isRecordNotFound(err)) throw new NotFoundError('EVENT_NOT_FOUND', 'Event not found');
    throw err;
  }
}
