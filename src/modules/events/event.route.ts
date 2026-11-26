import { Router, type Router as ExpressRouter } from "express";

import { authenticate, authorize } from "../../middleware/auth.middleware";

import { createEventSchema } from "./event.validation";
import { createEventController } from "./event.controller";
import validateRequest from "../../middleware/validate.middleware";

const router: ExpressRouter = Router();

router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateRequest(createEventSchema),
  createEventController,
);

export default router;
