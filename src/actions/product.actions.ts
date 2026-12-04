"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError, requireAdmin } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product";
import type { ActionResult } from "@/types";
import { z } from "zod";

export type ProductFormValues = z.input<typeof productSchema>;

export async function createProductAction(
  input: ProductFormValues
): Promise<ActionResult> {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Admin access required" };
  }

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await createProduct(parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
  } catch (error) {
    console.error("createProductAction error:", error);
    return { success: false, message: "Failed to create product" };
  }

  redirect("/admin/products");
}

export async function updateProductAction(
  id: string,
  input: ProductFormValues
): Promise<ActionResult> {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Admin access required" };
  }

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await updateProduct(id, parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
  } catch (error) {
    console.error("updateProductAction error:", error);
    return { success: false, message: "Failed to update product" };
  }

  redirect("/admin/products");
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Admin access required" };
  }

  try {
    const res = await deleteProduct(id);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: res.softDeleted
        ? "Product has existing orders, so it was archived (isActive: false)."
        : "Product deleted.",
    };
  } catch (error) {
    console.error("deleteProductAction error:", error);
    return { success: false, message: "Failed to delete product" };
  }
}
