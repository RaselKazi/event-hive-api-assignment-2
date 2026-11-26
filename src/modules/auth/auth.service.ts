import bcrypt from "bcrypt";
import AppError from "../../utils/app-error";
import type { SignupInput } from "./auth.validation";
import { createUser } from "./auth.repository";

const SALT_ROUNDS = 10;

const isDuplicateEmailError = (error: unknown): boolean => {
  if (typeof error === "object" && error !== null && "code" in error) {
    return error.code === "23505";
  }

  return false;
};

export const registerUser = async (input: SignupInput) => {
  try {
    const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);

    const user = await createUser({
      name: input.name,
      email: input.email,
      password: hashedPassword,
      role: input.role,
    });

    return user;
  } catch (error: unknown) {
    if (isDuplicateEmailError(error)) {
      throw new AppError("Email already registered", 409);
    }

    throw error;
  }
};
