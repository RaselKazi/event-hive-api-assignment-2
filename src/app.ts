import express, { type Express } from "express";
import errorHandler from "./middleware/error.middleware";
import authRouter from "./modules/auth/auth.route";

const app: Express = express();

// Global middlewares
app.use(express.json());

// Routes will be registered here

app.use("/api/v1/auth", authRouter);

// Must be registered after all routes
app.use(errorHandler);

export default app;
