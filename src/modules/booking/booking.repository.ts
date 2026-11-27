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
