import AppError from "../../utils/app-error";

import {
  createBookingRepository,
  findBookingsByAttendeeId,
  type CreatedBooking,
} from "./booking.repository";

import type { CreateBookingInput } from "./booking.validation";

export const createBookingService = async (
  data: CreateBookingInput,
  attendeeId: number,
): Promise<CreatedBooking> => {
  if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
    throw new AppError("Invalid attendee ID", 400);
  }

  try {
    return await createBookingRepository(data, attendeeId);
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "EVENT_NOT_FOUND":
          throw new AppError("Event not found", 404);

        case "INSUFFICIENT_SEATS":
          throw new AppError(
            "Not enough available seats for this booking",
            400,
          );

        case "BOOKING_CREATION_FAILED":
          throw new AppError("Failed to create booking", 500);
      }
    }

    throw error;
  }
};

export const getUserBookings = async (attendeeId: number) => {
  const bookings = await findBookingsByAttendeeId(attendeeId);

  return bookings;
};
