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

export interface EventBookingData {
  id: number;
  price: string;
  available_seats: number;
}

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

export interface BookingRow {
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
