import type { RequestHandler } from "express";

import AppError from "../../utils/app-error";
import sendResponse from "../../utils/response";

import type { CreateEventInput } from "./event.validation";
import { createEvent } from "./event.service";

export const createEventController: RequestHandler = async (req, res) => {
  const input = res.locals.validated?.body as CreateEventInput;

  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const event = await createEvent(input, req.user.id);

  sendResponse(res, 201, "Event created successfully", event);
};
