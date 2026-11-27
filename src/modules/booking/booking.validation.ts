import { z } from "zod";

export const CreateBookingSchema = z.object({
  event_id: z.coerce
    .number()
    .int("Event ID must be an integer")
    .positive("Event ID must be a positive number"),

  tickets_booked: z.coerce
    .number()
    .int("Tickets booked must be an integer")
    .positive("At least one ticket must be booked"),
});

export type CreateBookingInput = z.infer<typeof CreateBookingSchema>;
