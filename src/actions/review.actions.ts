"use server";

import { revalidatePath } from "next/cache";
import { AuthError, requireUser } from "@/lib/auth-helpers";
import {
  deleteReview,
  ReviewServiceError,
  upsertReview,
} from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review";
import type { ActionResult } from "@/types";

export async function saveReviewAction(
  productId: string,
  input: { rating: number; comment: string }
): Promise<ActionResult> {
  let userId: string;
  try {
    const user = await requireUser();
    userId = user.id;
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Please sign in to leave a review" };
  }

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await upsertReview(userId, productId, parsed.data);
    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review saved!" };
  } catch (error) {
    if (error instanceof ReviewServiceError) {
      return { success: false, message: error.message };
    }
    console.error("saveReviewAction error:", error);
    return { success: false, message: "Failed to save review" };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productId?: string
): Promise<ActionResult> {
  let userId: string;
  let isAdmin = false;
  try {
    const user = await requireUser();
    userId = user.id;
    isAdmin = user.role === "ADMIN";
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Authentication required" };
  }

  try {
    const resolvedProductId = await deleteReview(reviewId, userId, isAdmin);
    const targetId = productId || resolvedProductId;
    revalidatePath(`/products/${targetId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review deleted." };
  } catch (error) {
    if (error instanceof ReviewServiceError) {
      return { success: false, message: error.message };
    }
    console.error("deleteReviewAction error:", error);
    return { success: false, message: "Failed to delete review" };
  }
}
