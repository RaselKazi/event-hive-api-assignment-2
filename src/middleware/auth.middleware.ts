import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

import { env } from "../config/env";
import AppError from "../utils/app-error";
import type { AuthenticatedUser } from "../types/express";

const isAuthenticatedUser = (
  payload: string | JwtPayload,
): payload is JwtPayload & AuthenticatedUser => {
  if (typeof payload !== "object" || payload === null) {
    return false;
  }

  return (
    typeof payload.id === "number" &&
    Number.isInteger(payload.id) &&
    payload.id > 0 &&
    (payload.role === "attendee" || payload.role === "organizer")
  );
};

export const authenticate: RequestHandler = (req, _res, next) => {
  const authorization = req.get("Authorization");

  if (!authorization) {
    next(new AppError("Authentication required", 401));
    return;
  }

  const token = authorization.trim().replace(/^Bearer\s+/i, "");

  if (!token || /\s/.test(token)) {
    next(new AppError("Invalid or expired token", 401));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (!isAuthenticatedUser(decoded)) {
      next(new AppError("Invalid or expired token", 401));
      return;
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch {
    next(new AppError("Invalid or expired token", 401));
  }
};

type UserRole = AuthenticatedUser["role"];

export const authorize = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      next(new AppError("Authentication required", 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError("You do not have permission to perform this action", 403),
      );
      return;
    }

    next();
  };
};
