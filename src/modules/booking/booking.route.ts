import { Router, type Router as ExpressRouter } from "express";

import { authenticate } from "../../middleware/auth.middleware";

import { createBookingController } from "./booking.controller";
import { CreateBookingSchema } from "./booking.validation";
import validateRequest from "../../middleware/validate.middleware";

const router: ExpressRouter = Router();

router.post(
  "/",
  authenticate,
  validateRequest(CreateBookingSchema),
  createBookingController,
);

export default router;
