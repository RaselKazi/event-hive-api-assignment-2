import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),

  description: z.string().trim().min(1, "Description is required"),

  category: z.string().trim().min(1, "Category is required"),

  date: z.iso.datetime({
    message: "Please provide a valid ISO date and time",
  }),

  location: z.string().trim().min(1, "Location is required"),

  total_seats: z
    .number()
    .int("Total seats must be an integer")
    .positive("Total seats must be greater than 0"),

  price: z
    .number()
    .finite("Price must be a valid number")
    .nonnegative("Price cannot be negative"),
});
export const getEventsQuerySchema = z.object({
  search: z.string().trim().optional(),
});

export const getEventParamsSchema = z.object({
  id: z.coerce
    .number()
    .int("Event ID must be an integer")
    .positive("Event ID must be a positive number"),
});

export type GetEventParams = z.infer<typeof getEventParamsSchema>;

export type GetEventsQuery = z.infer<typeof getEventsQuerySchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
