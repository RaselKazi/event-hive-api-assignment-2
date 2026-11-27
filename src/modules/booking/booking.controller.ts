import type { RequestHandler } from "express";

import {
  createBookingService,
  getUserBookings,
  cancelBooking,
} from "./booking.service";

import type { CreateBookingInput } from "./booking.validation";
import sendResponse from "../../utils/response";
import AppError from "../../utils/app-error";

export const createBookingController: RequestHandler = async (req, res) => {
  const data = res.locals.validated?.body as CreateBookingInput;

  const attendeeId = req.user.id;

  if (typeof attendeeId !== "number") {
    throw new AppError("Authenticated user ID is missing", 401);
  }

  const booking = await createBookingService(data, attendeeId);

  sendResponse(res, 201, "Booking created successfully", booking);
};

export const getUserBookingsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const attendeeId = req.user.id;

    if (typeof attendeeId !== "number") {
      throw new AppError("Authenticated user ID is missing", 401);
    }

    const bookings = await getUserBookings(attendeeId);

    sendResponse(res, 200, "Bookings retrieved successfully", bookings);
  } catch (error) {
    next(error);
  }
};

export const cancelBookingController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const attendeeId = req.user.id;
    const bookingId = Number(req.params.id);

    if (typeof attendeeId !== "number") {
      throw new AppError("Authenticated user ID is missing", 401);
    }

    if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
      throw new AppError("Invalid booking ID", 400);
    }

    const cancelledBooking = await cancelBooking(bookingId, attendeeId);

    sendResponse(res, 200, "Booking cancelled successfully", cancelledBooking);
  } catch (error) {
    next(error);
  }
};
