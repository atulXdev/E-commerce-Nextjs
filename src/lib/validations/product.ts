import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().min(0, "Price must be 0 or greater"),
  stock: z.coerce.number().int().min(0, "Stock must be 0 or greater"),
  category: z.string().trim().min(1, "Category is required"),
  subCategory: z.string().trim().min(1, "Subcategory is required"),
  brand: z.string().trim().min(1, "Brand is required"),
  images: z
    .array(z.string().trim().url("Each image must be a valid URL"))
    .min(1, "At least one product image URL is required"),
  variants: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Variant name is required"),
        value: z.string().trim().min(1, "Variant value is required"),
      })
    )
    .default([]),
  isActive: z.boolean().optional().default(true),
});

export const productUpdateSchema = productSchema.partial();

export const productQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  subCategory: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  sort: z
    .enum(["newest", "price-asc", "price-desc", "rating"])
    .default("newest"),
  includeInactive: z
    .union([z.boolean(), z.string().transform((v) => v === "true")])
    .optional(),
});

export type ProductInput = z.infer<typeof productSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type ProductQuery = z.infer<typeof productQuerySchema>;
