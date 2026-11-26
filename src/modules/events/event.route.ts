import { Router, type Router as ExpressRouter } from "express";

import { authenticate, authorize } from "../../middleware/auth.middleware";

import { createEventSchema, getEventsQuerySchema } from "./event.validation";

import {
  createEventController,
  getAllEventsController,
} from "./event.controller";
import validateRequest from "../../middleware/validate.middleware";

const router: ExpressRouter = Router();

router.get(
  "/",
  validateRequest(getEventsQuerySchema, "query"),
  getAllEventsController,
);

router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateRequest(createEventSchema),
  createEventController,
);

export default router;
