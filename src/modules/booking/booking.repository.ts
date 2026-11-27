import type { PoolClient } from "pg";

import { pool } from "../../config/database";

import type { CreateBookingInput } from "./booking.validation";

export interface CreatedBooking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
}

interface EventBookingData {
  id: number;
  price: string;
  available_seats: number;
}

export const createBookingRepository = async (
  data: CreateBookingInput,
  attendeeId: number,
): Promise<CreatedBooking> => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Lock the event row to prevent concurrent bookings.
    const eventResult = await client.query<EventBookingData>(
      `
        SELECT
          id,
          price,
          available_seats
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [data.event_id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    // 2. Check available seats.
    if (event.available_seats < data.tickets_booked) {
      throw new Error("INSUFFICIENT_SEATS");
    }

    // 3. Calculate total booking price.
    const totalPrice = Number(event.price) * data.tickets_booked;

    // 4. Create booking.
    const bookingResult = await client.query<CreatedBooking>(
      `
        INSERT INTO bookings (
          event_id,
          attendee_id,
          tickets_booked,
          total_price,
          status
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING
          id,
          event_id,
          attendee_id,
          tickets_booked,
          total_price,
          status,
          created_at,
          updated_at
      `,
      [data.event_id, attendeeId, data.tickets_booked, totalPrice, "confirmed"],
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new Error("BOOKING_CREATION_FAILED");
    }

    // 5. Decrease available seats.
    await client.query(
      `
        UPDATE events
        SET
          available_seats = available_seats - $1,
          updated_at = NOW()
        WHERE id = $2
      `,
      [data.tickets_booked, data.event_id],
    );

    // 6. Commit transaction.
    await client.query("COMMIT");

    return booking;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export interface UserBooking {
  id: number;
  event: {
    id: number;
    title: string;
    date: Date | string;
    location: string;
  };
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date | string;
}

interface BookingRow {
  id: number;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
}

export const findBookingsByAttendeeId = async (
  attendeeId: number,
): Promise<UserBooking[]> => {
  const query = `
    SELECT
      b.id,
      e.id AS event_id,
      e.title AS event_title,
      e.date AS event_date,
      e.location AS event_location,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings AS b
    INNER JOIN events AS e
      ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC;
  `;

  const result = await pool.query<BookingRow>(query, [attendeeId]);

  return result.rows.map((booking) => ({
    id: booking.id,
    event: {
      id: booking.event_id,
      title: booking.event_title,
      date: booking.event_date,
      location: booking.event_location,
    },
    tickets_booked: booking.tickets_booked,
    total_price: booking.total_price,
    status: booking.status,
    created_at: booking.created_at,
  }));
};

export interface BookingCancellationRecord {
  id: number;
  attendee_id: number;
  event_id: number;
  tickets_booked: number;
  total_price: string;
  status: string;
  event_date: Date;
}

export interface CancelledBooking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}

// Runs all cancellation operations inside one transaction.
export const withBookingTransaction = async <T>(
  callback: (client: PoolClient) => Promise<T>,
): Promise<T> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await callback(client);

    await client.query("COMMIT");

    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Finds and locks the booking and its associated event.
export const findBookingForCancellation = async (
  client: PoolClient,
  bookingId: number,
): Promise<BookingCancellationRecord | null> => {
  const query = `
    SELECT
      b.id,
      b.attendee_id,
      b.event_id,
      b.tickets_booked,
      b.total_price,
      b.status,
      e.date AS event_date
    FROM bookings AS b
    INNER JOIN events AS e
      ON e.id = b.event_id
    WHERE b.id = $1
    FOR UPDATE OF b, e;
  `;

  const result = await client.query<BookingCancellationRecord>(query, [
    bookingId,
  ]);

  return result.rows[0] ?? null;
};

// Restores the cancelled booking's seats to the event.
export const restoreEventSeats = async (
  client: PoolClient,
  eventId: number,
  ticketsBooked: number,
): Promise<void> => {
  const query = `
    UPDATE events
    SET available_seats = available_seats + $1
    WHERE id = $2;
  `;

  const result = await client.query(query, [ticketsBooked, eventId]);

  if (result.rowCount !== 1) {
    throw new Error("Failed to restore event seats");
  }
};

// Changes booking status to cancelled.
export const updateBookingStatus = async (
  client: PoolClient,
  bookingId: number,
): Promise<CancelledBooking> => {
  const query = `
    UPDATE bookings
    SET
      status = 'cancelled',
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $1
    RETURNING
      id,
      event_id,
      attendee_id,
      tickets_booked,
      total_price,
      status,
      created_at,
      updated_at;
  `;

  const result = await client.query<CancelledBooking>(query, [bookingId]);

  const booking = result.rows[0];

  if (!booking) {
    throw new Error("Failed to cancel booking");
  }

  return booking;
};
