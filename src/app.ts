import express, { type Express } from "express";
import errorHandler from "./middleware/error.middleware";
import authRouter from "./modules/auth/auth.route";
import { authenticate, authorize } from "./middleware/auth.middleware";
import eventRouter from "./modules/event/event.route";
import bookingRouter from "./modules/booking/booking.route";

const app: Express = express();

// Global middlewares
app.use(express.json());

// Routes will be registered here

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);
// Must be registered after all routes
app.get("/api/v1/auth/test-auth", authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

app.get(
  "/api/v1/auth/test-organizer",
  authenticate,
  authorize("organizer"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Organizer access granted",
      user: req.user,
    });
  },
);
app.use(errorHandler);

export default app;
