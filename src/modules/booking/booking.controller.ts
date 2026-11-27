import type { RequestHandler } from "express";

import { createBookingService, getUserBookings } from "./booking.service";

import type { CreateBookingInput } from "./booking.validation";
import sendResponse from "../../utils/response";

export const createBookingController: RequestHandler = async (req, res) => {
  const data = res.locals.validated?.body as CreateBookingInput;

  const attendeeId = req.user.id;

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
      throw new Error("Authenticated user ID is missing");
    }

    const bookings = await getUserBookings(attendeeId);

    sendResponse(res, 200, "Bookings retrieved successfully", bookings);
  } catch (error) {
    next(error);
  }
};
