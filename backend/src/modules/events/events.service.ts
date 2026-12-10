import { prisma } from '../../lib/prisma';
import { toCents, toEventDto, type EventDto } from './events.mapper';

export type CreateEventInput = {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: number;
  seatsAvailable: number;
};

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
