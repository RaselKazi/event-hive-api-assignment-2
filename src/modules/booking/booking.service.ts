import AppError from "../../utils/app-error";
import { BOOKING_STATUS, type CreatedBooking } from "./booking.interface";

import {
  createBookingRepository,
  findBookingsByAttendeeId,
  findBookingForCancellation,
  restoreEventSeats,
  updateBookingStatus,
  withBookingTransaction,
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

export const cancelBooking = async (bookingId: number, attendeeId: number) => {
  return withBookingTransaction(async (client) => {
    // 1. Find and lock the booking.
    const booking = await findBookingForCancellation(client, bookingId);

    if (!booking) {
      throw new AppError("Booking not found", 404);
    }

    // 2. Verify booking ownership.
    if (booking.attendee_id !== attendeeId) {
      throw new AppError("You are not authorized to cancel this booking", 403);
    }

    // 3. Prevent cancelling an already-cancelled booking.
    if (booking.status === BOOKING_STATUS.CANCELLED) {
      throw new AppError("Booking is already cancelled", 409);
    }

    // 4. Check whether the event has already started.
    const eventDate = new Date(booking.event_date);

    if (
      Number.isNaN(eventDate.getTime()) ||
      eventDate.getTime() <= Date.now()
    ) {
      throw new AppError(
        "Cannot cancel booking after the event has started",
        400,
      );
    }

    // 5. Restore available seats.
    await restoreEventSeats(client, booking.event_id, booking.tickets_booked);

    // 6. Update booking status.
    const cancelledBooking = await updateBookingStatus(client, bookingId);

    return cancelledBooking;
  });
};
