import { z } from "zod";

export const cartItemInputSchema = z.object({
  productId: z.string().min(1),
  variant: z.string().default(""),
  quantity: z.coerce.number().int().min(1),
});

export const cartUpdateSchema = z.object({
  items: z.array(cartItemInputSchema).default([]),
  mode: z.enum(["merge", "replace"]).default("replace"),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
