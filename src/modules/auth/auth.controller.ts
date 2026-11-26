import type { RequestHandler } from "express";
import sendResponse from "../../utils/response";
import type { LoginInput, SignupInput } from "./auth.validation";
import { loginUser, registerUser } from "./auth.service";

export const signupController: RequestHandler = async (_req, res) => {
  const input = res.locals.validated?.body as SignupInput;

  const user = await registerUser(input);

  sendResponse(res, 201, "User registered successfully", user);
};

export const loginController: RequestHandler = async (_req, res) => {
  const input = res.locals.validated?.body as LoginInput;

  const result = await loginUser(input);

  sendResponse(res, 200, "Login successful", result);
};
