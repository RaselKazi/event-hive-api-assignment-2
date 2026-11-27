import type { RequestHandler } from "express";

import AppError from "../../utils/app-error";
import sendResponse from "../../utils/response";
import type {
  CreateEventInput,
  EventIdParams,
  UpdateEventInput,
  GetEventsQuery,
} from "./event.validation";
import {
  createEvent,
  deleteEventService,
  getEventById,
  updateEvent,
  getAllEvents,
} from "./event.service";

export const createEventController: RequestHandler = async (req, res) => {
  const input = res.locals.validated?.body as CreateEventInput;

  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const event = await createEvent(input, req.user.id);

  sendResponse(res, 201, "Event created successfully", event);
};

export const getAllEventsController: RequestHandler = async (_req, res) => {
  const query = res.locals.validated?.query as GetEventsQuery;

  const events = await getAllEvents(query);

  sendResponse(res, 200, "Events retrieved successfully", events);
};

export const getEventByIdController: RequestHandler = async (_req, res) => {
  const params = res.locals.validated?.params as EventIdParams;

  const event = await getEventById(params);

  sendResponse(res, 200, "Event retrieved successfully", event);
};

export const updateEventController: RequestHandler = async (req, res) => {
  const params = res.locals.validated?.params as EventIdParams;

  const data = res.locals.validated?.body as UpdateEventInput;

  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }
  const organizerId = req.user.id;

  const event = await updateEvent(params, data, organizerId);

  sendResponse(res, 200, "Event updated successfully", event);
};

export const deleteEventController: RequestHandler = async (req, res) => {
  const params = res.locals.validated?.params as EventIdParams;

  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }
  const organizerId = req.user.id;

  await deleteEventService(params.id, organizerId);

  sendResponse(res, 200, "Event deleted successfully", null);
};
