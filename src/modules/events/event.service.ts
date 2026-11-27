import AppError from "../../utils/app-error";
import {
  createEvent as createEventRepository,
  getAllEvents as getAllEventsRepository,
  getEventById as getEventByIdRepository,
} from "./event.repository";

import type {
  CreateEventInput,
  GetEventParams,
  GetEventsQuery,
} from "./event.validation";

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

export const getEventById = async (params: GetEventParams) => {
  const event = await getEventByIdRepository(params.id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return event;
};
