import type { CreateEventInput } from "./event.validation";
import { createEvent as createEventRepository } from "./event.repository";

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
