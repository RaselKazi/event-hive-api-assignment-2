import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import AppError from "../utils/app-error";

type RequestTarget = "body" | "query" | "params";

const validateRequest = (
  schema: ZodType,
  target: RequestTarget = "body",
): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.map(String).join(".") || target,
        message: issue.message,
      }));

      next(new AppError("Validation Error", 400, errors));
      return;
    }

    next();
  };
};

export default validateRequest;
