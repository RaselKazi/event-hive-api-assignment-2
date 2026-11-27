import type { NextFunction, Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";

const LOG_DIRECTORY = path.resolve(process.cwd(), "logs");
const LOG_FILE = path.join(LOG_DIRECTORY, "requests.log");

// Ensure the log directory exists.
fs.mkdirSync(LOG_DIRECTORY, { recursive: true });

// Create a reusable writable stream.
const logStream = fs.createWriteStream(LOG_FILE, {
  flags: "a",
  encoding: "utf8",
});

logStream.on("error", (error: Error) => {
  console.error("Logger stream error:", error);
});

const logger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = process.hrtime.bigint();

  res.on("finish", () => {
    const duration = Number(process.hrtime.bigint() - startTime) / 1_000_000;

    const logEntry = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Number(duration.toFixed(2)),
      ip: req.ip,
    };

    logStream.write(`${JSON.stringify(logEntry)}\n`);
  });

  next();
};

export default logger;
