import {
  createEvent as createEventRepository,
  getAllEvents as getAllEventsRepository,
} from "./event.repository";

import type { CreateEventInput, GetEventsQuery } from "./event.validation";

export const createEvent = async (
  input: CreateEventInput,
  organizerId: number,
) => {
  const event = await createEventRepository({
    ...input,
    organizer_id: organizerId,
  });

  return event;
};

export const getAllEvents = async (query: GetEventsQuery) => {
  const events = await getAllEventsRepository(query.search);

  return events;
};
