import type { QueryResultRow } from "pg";

import { pool } from "../../config/database";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";

export interface EventRecord extends QueryResultRow {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

interface CreateEventRepositoryInput extends CreateEventInput {
  organizer_id: number;
}

export const createEvent = async (
  eventData: CreateEventRepositoryInput,
): Promise<EventRecord> => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = eventData;

  const result = await pool.query<EventRecord>(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING
      id,
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
      created_at,
      updated_at`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  const event = result.rows[0];

  if (!event) {
    throw new Error("Failed to create event");
  }

  return event;
};
export const getAllEvents = async (search?: string): Promise<EventRecord[]> => {
  const values: string[] = [];

  let query = `
    SELECT
      id,
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
      created_at,
      updated_at
    FROM events
  `;

  if (search) {
    values.push(`%${search}%`);

    query += `
      WHERE
        title ILIKE $1
        OR description ILIKE $1
    `;
  }

  query += `
    ORDER BY created_at DESC
  `;

  const result = await pool.query<EventRecord>(query, values);

  return result.rows;
};

export const getEventById = async (id: number): Promise<EventRecord | null> => {
  const result = await pool.query<EventRecord>(
    `SELECT
      id,
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
      created_at,
      updated_at
    FROM events
    WHERE id = $1
    LIMIT 1`,
    [id],
  );

  return result.rows[0] ?? null;
};

export const updateEvent = async (
  id: number,
  data: UpdateEventInput,
): Promise<EventRecord | null> => {
  const fields = Object.keys(data) as (keyof UpdateEventInput)[];

  const values: unknown[] = [];

  const setClauses = fields.map((field) => {
    values.push(data[field]);

    return `${field} = $${values.length}`;
  });

  values.push(id);

  const result = await pool.query<EventRecord>(
    `UPDATE events
     SET ${setClauses.join(", ")},
         updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING *`,
    values,
  );

  return result.rows[0] ?? null;
};

export const hasConfirmedBookingsRepository = async (
  event_id: number,
): Promise<boolean> => {
  const result = await pool.query<{ exists: boolean }>(
    `
      SELECT EXISTS (
        SELECT 1
        FROM bookings
        WHERE event_id = $1
          AND status = 'confirmed'
      ) AS exists
    `,
    [event_id],
  );

  return result.rows[0]?.exists ?? false;
};

export const deleteEventRepository = async (
  event_id: number,
): Promise<number | null> => {
  const result = await pool.query<{ id: number }>(
    `
      DELETE FROM events
      WHERE id = $1
      RETURNING id
    `,
    [event_id],
  );

  return result.rows[0]?.id ?? null;
};
