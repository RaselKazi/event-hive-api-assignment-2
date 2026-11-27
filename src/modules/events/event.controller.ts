import type { RequestHandler } from "express";

import AppError from "../../utils/app-error";
import sendResponse from "../../utils/response";

import type { CreateEventInput, GetEventParams } from "./event.validation";
import { createEvent, getEventById } from "./event.service";

export const createEventController: RequestHandler = async (req, res) => {
  const input = res.locals.validated?.body as CreateEventInput;

  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const event = await createEvent(input, req.user.id);

  sendResponse(res, 201, "Event created successfully", event);
};
import type { GetEventsQuery } from "./event.validation";
import { getAllEvents } from "./event.service";

export const getAllEventsController: RequestHandler = async (_req, res) => {
  const query = res.locals.validated?.query as GetEventsQuery;

  const events = await getAllEvents(query);

  sendResponse(res, 200, "Events retrieved successfully", events);
};

export const getEventByIdController: RequestHandler = async (_req, res) => {
  const params = res.locals.validated?.params as GetEventParams;

  const event = await getEventById(params);

  sendResponse(res, 200, "Event retrieved successfully", event);
};
