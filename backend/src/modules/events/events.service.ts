import { prisma } from '../../lib/prisma';
import type { CreateEventInput } from './events.schemas';
import { toCents, toEventDto, type EventDto } from './events.mapper';

export async function createEvent(input: CreateEventInput): Promise<EventDto> {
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
