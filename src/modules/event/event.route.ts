import { Router, type Router as ExpressRouter } from "express";

import { authenticate, authorize } from "../../middleware/auth.middleware";

import {
  createEventSchema,
  getEventsQuerySchema,
  EventIdParamsSchema,
  updateEventSchema,
} from "./event.validation";

import {
  createEventController,
  deleteEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
} from "./event.controller";
import validateRequest from "../../middleware/validate.middleware";

const router: ExpressRouter = Router();

router.get(
  "/",
  validateRequest(getEventsQuerySchema, "query"),
  getAllEventsController,
);

router.get(
  "/:id",
  validateRequest(EventIdParamsSchema, "params"),
  getEventByIdController,
);
router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateRequest(createEventSchema),
  createEventController,
);

router.patch(
  "/:id",
  authenticate,
  authorize("organizer"),
  validateRequest(EventIdParamsSchema, "params"),
  validateRequest(updateEventSchema),
  updateEventController,
);
router.delete(
  "/:id",
  authenticate,
  validateRequest(EventIdParamsSchema, "params"),
  deleteEventController,
);
export default router;
