"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import {
  createOrder,
  OrderServiceError,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import {
  checkoutAddressSchema,
  statusReasonSchema,
  type CheckoutAddressFormValues,
} from "@/lib/validations/order";
import type { ActionResult } from "@/types";

export async function placeOrderAction(
  input: CheckoutAddressFormValues
): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = checkoutAddressSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your shipping details",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdOrderId = "";

  try {
    const order = await createOrder(user.id, parsed.data);
    createdOrderId = order._id;

    revalidatePath("/products");
    revalidatePath("/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "EMPTY_CART") {
        return {
          success: false,
          message: "Your cart is empty. Add items before checking out.",
        };
      }
      if (error.message === "PRODUCT_UNAVAILABLE") {
        return {
          success: false,
          message: "One or more items in your cart are no longer available.",
        };
      }
      if (error.message.startsWith("OUT_OF_STOCK:")) {
        const name = error.message.split(":")[1] || "a product";
        return {
          success: false,
          message: `Insufficient stock for ${name}. Please adjust your cart.`,
        };
      }
    }

    console.error("placeOrderAction error:", error);
    return {
      success: false,
      message: "Could not place order. Please try again.",
    };
  }

  redirect(`/orders/${createdOrderId}/success`);
}

export async function cancelOrderAction(
  orderId: string,
  reason: string
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = statusReasonSchema.safeParse({ reason });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.flatten().fieldErrors.reason?.[0] ?? "Reason required",
    };
  }

  try {
    await transitionOrderStatus({
      orderId,
      toStatus: "CANCELLED",
      actorId: user.id,
      actorRole: "USER",
      reason: parsed.data.reason,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    return { success: true, message: "Order cancelled and stock restored." };
  } catch (error) {
    if (error instanceof OrderServiceError) {
      return { success: false, message: error.message };
    }
    console.error("cancelOrderAction error:", error);
    return { success: false, message: "Failed to cancel order." };
  }
}

export async function requestReturnAction(
  orderId: string,
  reason: string
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = statusReasonSchema.safeParse({ reason });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.flatten().fieldErrors.reason?.[0] ?? "Reason required",
    };
  }

  try {
    await transitionOrderStatus({
      orderId,
      toStatus: "RETURN_REQUESTED",
      actorId: user.id,
      actorRole: "USER",
      reason: parsed.data.reason,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    return { success: true, message: "Return request submitted." };
  } catch (error) {
    if (error instanceof OrderServiceError) {
      return { success: false, message: error.message };
    }
    console.error("requestReturnAction error:", error);
    return { success: false, message: "Failed to submit return request." };
  }
}
