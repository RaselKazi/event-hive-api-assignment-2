import { pool } from "../../config/database";
import AppError from "../../utils/app-error";
import {
  createEvent as createEventRepository,
  deleteEventRepository,
  getAllEvents as getAllEventsRepository,
  getEventById as getEventByIdRepository,
  hasConfirmedBookingsRepository,
  updateEvent as updateEventRepository,
} from "./event.repository";

import type {
  CreateEventInput,
  EventIdParams,
  GetEventsQuery,
  UpdateEventInput,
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

export const getEventById = async (params: EventIdParams) => {
  const event = await getEventByIdRepository(params.id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return event;
};

export const updateEvent = async (
  params: EventIdParams,
  data: UpdateEventInput,
  organizerId: number,
) => {
  // 1. Find existing event
  const existingEvent = await getEventByIdRepository(params.id);

  if (!existingEvent) {
    throw new AppError("Event not found", 404);
  }

  // 2. Check event ownership
  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError("You are not authorized to update this event", 403);
  }

  // 3. Recalculate available seats if total_seats changes
  if (data.total_seats !== undefined) {
    const soldResult = await pool.query<{ sold: string }>(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings
       WHERE event_id = $1
         AND status = 'confirmed'`,
      [params.id],
    );

    const sold = Number(soldResult.rows[0]?.sold ?? 0);

    const availableSeats = data.total_seats - sold;

    if (availableSeats < 0) {
      throw new AppError(
        "Total seats cannot be less than tickets already sold",
        400,
      );
    }

    // 4. Update total and available seats
    const updatedData: UpdateEventInput & {
      available_seats: number;
    } = {
      ...data,
      available_seats: availableSeats,
    };

    return updateEventRepository(params.id, updatedData);
  }

  // 5. Update other provided fields
  return updateEventRepository(params.id, data);
};

export const deleteEventService = async (
  eventId: number,
  organizerId: number,
): Promise<void> => {
  // 1. Find existing event
  const existingEvent = await getEventByIdRepository(eventId);

  if (!existingEvent) {
    throw new AppError("Event not found", 404);
  }

  // 2. Verify event ownership
  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError("You are not authorized to delete this event", 403);
  }

  // 3. Check confirmed bookings
  const hasConfirmedBookings = await hasConfirmedBookingsRepository(eventId);

  if (hasConfirmedBookings) {
    throw new AppError(
      "Cannot delete event because it has confirmed bookings",
      400,
    );
  }

  // 4. Delete event
  const deletedEventId = await deleteEventRepository(eventId);

  if (!deletedEventId) {
    throw new AppError("Failed to delete event", 500);
  }
};
