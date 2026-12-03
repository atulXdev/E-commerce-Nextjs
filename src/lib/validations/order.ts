import { z } from "zod";

export const checkoutAddressSchema = z.object({
  name: z.string().trim().min(2, "Full name is required"),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number")
    .max(20, "Phone number is too long"),
  address: z.string().trim().min(5, "Street address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  postalCode: z
    .string()
    .trim()
    .min(4, "Postal / PIN code is required")
    .max(12, "Postal / PIN code is too long"),
  country: z.string().trim().min(2, "Country is required").default("India"),
});

export const statusReasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Please provide a short reason (at least 3 characters)")
    .max(300, "Reason is too long"),
});

export type CheckoutAddressInput = z.infer<typeof checkoutAddressSchema>;
export type CheckoutAddressFormValues = z.input<typeof checkoutAddressSchema>;
