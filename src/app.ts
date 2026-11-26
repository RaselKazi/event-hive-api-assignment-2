import express, { type Express } from "express";
import errorHandler from "./middleware/error.middleware";

const app: Express = express();

// Global middlewares
app.use(express.json());

// Routes will be registered here

// Must be registered after all routes
app.use(errorHandler);

export default app;
