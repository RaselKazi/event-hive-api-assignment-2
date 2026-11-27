import type { RequestHandler } from "express";

import { createBookingService } from "./booking.service";

import type { CreateBookingInput } from "./booking.validation";
import sendResponse from "../../utils/response";

export const createBookingController: RequestHandler = async (req, res) => {
  const data = res.locals.validated?.body as CreateBookingInput;

  const attendeeId = req.user.id;

  const booking = await createBookingService(data, attendeeId);

  sendResponse(res, 201, "Booking created successfully", booking);
};
