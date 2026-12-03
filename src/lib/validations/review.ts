import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5"),
  comment: z
    .string()
    .trim()
    .min(5, "Review must be at least 5 characters")
    .max(1000, "Review is too long"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
