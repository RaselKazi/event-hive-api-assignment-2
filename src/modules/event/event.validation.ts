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

export const updateEventParamsSchema = z.object({
  id: z.coerce
    .number()
    .int("Event ID must be an integer")
    .positive("Event ID must be a positive number"),
});

export const updateEventSchema = z
  .object({
    title: z
      .string({
        error: "Title is must be a string",
      })
      .trim()
      .optional(),

    description: z
      .string({ error: "Description is must be a string" })
      .trim()
      .optional(),

    category: z
      .string({ error: "Category is must be a string" })
      .trim()
      .optional(),

    date: z.coerce
      .date({
        error: "Invalid event date",
      })
      .optional(),

    location: z
      .string({ error: "Location is must be a string" })
      .trim()
      .min(1, "Location is required")
      .optional(),

    total_seats: z
      .number()
      .int("Total seats must be an integer")
      .positive("Total seats must be greater than zero")
      .optional(),

    price: z.number().positive("Price must be a positive number").optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type UpdateEventParams = z.infer<typeof updateEventParamsSchema>;

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export type GetEventParams = z.infer<typeof getEventParamsSchema>;

export type GetEventsQuery = z.infer<typeof getEventsQuerySchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
