import { Router, type Router as ExpressRouter } from "express";

import { authenticate } from "../../middleware/auth.middleware";

import {
  cancelBookingController,
  createBookingController,
  getUserBookingsController,
} from "./booking.controller";
import {
  CancelBookingParamsSchema,
  CreateBookingSchema,
} from "./booking.validation";
import validateRequest from "../../middleware/validate.middleware";

const router: ExpressRouter = Router();

router.post(
  "/",
  authenticate,
  validateRequest(CreateBookingSchema),
  createBookingController,
);

router.get("/", authenticate, getUserBookingsController);
router.patch(
  "/:id/cancel",
  authenticate,
  validateRequest(CancelBookingParamsSchema, "params"),
  cancelBookingController,
);
export default router;
