import type { QueryResultRow } from "pg";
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

export interface UserWithPassword extends UserRecord {
  password: string;
}
