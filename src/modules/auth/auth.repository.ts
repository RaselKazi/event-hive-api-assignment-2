import type { QueryResultRow } from "pg";
import { pool } from "../../config/database";

export type UserRole = "attendee" | "organizer";

export interface UserRecord extends QueryResultRow {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export const createUser = async (
  userData: CreateUserInput,
): Promise<UserRecord> => {
  const { name, email, password, role } = userData;

  const result = await pool.query<UserRecord>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, password, role],
  );

  const user = result.rows[0];

  if (!user) {
    throw new Error("Failed to create user");
  }

  return user;
};

export interface UserWithPassword extends UserRecord {
  password: string;
}

export const findUserByEmail = async (
  email: string,
): Promise<UserWithPassword | null> => {
  const result = await pool.query<UserWithPassword>(
    `SELECT
       id,
       name,
       email,
       password,
       role,
       created_at,
       updated_at
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email],
  );

  return result.rows[0] ?? null;
};
