import type { RequestHandler } from "express";
import sendResponse from "../../utils/response";
import type { SignupInput } from "./auth.validation";
import { registerUser } from "./auth.service";

export const signupController: RequestHandler = async (_req, res) => {
  const input = res.locals.validated?.body as SignupInput;

  const user = await registerUser(input);

  sendResponse(res, 201, "User registered successfully", user);
};
