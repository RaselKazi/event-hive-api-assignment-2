import bcrypt from "bcrypt";
import AppError from "../../utils/app-error";
import type { SignupInput } from "./auth.validation";
import { createUser } from "./auth.repository";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { findUserByEmail } from "./auth.repository";
import type { LoginInput } from "./auth.validation";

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

export const loginUser = async (input: LoginInput) => {
  const user = await findUserByEmail(input.email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.password);

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const expiresIn: SignOptions["expiresIn"] = env.JWT_EXPIRES_IN as NonNullable<
    SignOptions["expiresIn"]
  >;

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    env.JWT_SECRET,
    {
      expiresIn,
    },
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};
