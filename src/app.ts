import express, { type Express, type Request, type Response } from "express";

import authRouter from "./modules/auth/auth.route";
import eventRouter from "./modules/event/event.route";
import bookingRouter from "./modules/booking/booking.route";

import errorHandler from "./middleware/error.middleware";
import { authenticate } from "./middleware/auth.middleware";
import logger from "./middleware/logger";

const app: Express = express();

const API_PREFIX = "/api/v1";

// ============================================
// Global Middlewares
// ============================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

// ============================================
// Health Check
// ============================================
app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
    data: {
      status: "Root endpoint is healthy",
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV ?? "development",
    },
  });
});
app.get(`${API_PREFIX}/health`, (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
    data: {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV ?? "development",
    },
  });
});

// ============================================
// API Routes
// ============================================

app.use(`${API_PREFIX}/auth`, authRouter);
app.use(`${API_PREFIX}/events`, eventRouter);
app.use(`${API_PREFIX}/bookings`, bookingRouter);

// ============================================
// Protected Test Route
// ============================================

if (process.env.NODE_ENV !== "production") {
  app.get(
    `${API_PREFIX}/auth/test-auth`,
    authenticate,
    (req: Request, res: Response) => {
      res.status(200).json({
        success: true,
        message: "Authentication successful",
        data: {
          user: req.user,
        },
      });
    },
  );
}

// ============================================
// 404 Handler
// ============================================

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
    path: _req.originalUrl,
  });
});

// ============================================
// Global Error Handler (Must Be Last)
// ============================================

app.use(errorHandler);

export default app;
