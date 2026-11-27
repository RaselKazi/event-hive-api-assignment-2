import { Router, type Router as ExpressRouter } from "express";

import { authenticate, authorize } from "../../middleware/auth.middleware";

import {
  createEventSchema,
  getEventParamsSchema,
  getEventsQuerySchema,
  updateEventParamsSchema,
  updateEventSchema,
} from "./event.validation";

import {
  createEventController,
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
  validateRequest(getEventParamsSchema, "params"),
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
  validateRequest(updateEventParamsSchema, "params"),
  validateRequest(updateEventSchema),
  updateEventController,
);

export default router;
