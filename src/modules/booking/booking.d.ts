/**
 * Booking domain types
 */

export const BOOKING_STATUS = {
  CONFIRMED: "confirmed",
  CANCELLED: "cancelled",
} as const;

export type BookingStatus =
  (typeof BOOKING_STATUS)[keyof typeof BOOKING_STATUS];

/**
 * Shared event information
 */
export interface BookingEvent {
  id: number;
  title: string;
  date: Date | string;
  location: string;
}

/**
 * Base booking properties
 */
export interface BookingBase {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
}

/**
 * Database booking record
 */
export interface CreatedBooking extends BookingBase {
  created_at: Date;
  updated_at: Date;
}

/**
 * Event information required during booking
 */
export interface EventBookingData {
  id: number;
  price: string;
  available_seats: number;
}

/**
 * Booking information returned to the attendee
 */
export interface UserBooking {
  id: number;
  event: BookingEvent;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date | string;
}

/**
 * Booking information for administrative listing
 */
export interface BookingRow {
  id: number;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
}

/**
 * Booking information required for cancellation
 */
export interface BookingCancellationRecord extends Pick<
  BookingBase,
  "id" | "attendee_id" | "event_id" | "tickets_booked" | "total_price"
> {
  event_date: Date;
  status: BookingStatus;
}

/**
 * Cancelled booking database record
 */
export interface CancelledBooking extends CreatedBooking {
  status: typeof BOOKING_STATUS.CANCELLED;
}
