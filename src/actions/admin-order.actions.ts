"use server";

import { revalidatePath } from "next/cache";
import { AuthError, requireAdmin } from "@/lib/auth-helpers";
import {
  OrderServiceError,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import type { ActionResult, OrderStatus } from "@/types";

export async function adminUpdateOrderStatusAction(
  orderId: string,
  toStatus: OrderStatus,
  reason = ""
): Promise<ActionResult> {
  let adminId: string;
  try {
    const admin = await requireAdmin();
    adminId = admin.id;
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Admin authorization required" };
  }

  try {
    await transitionOrderStatus({
      orderId,
      toStatus,
      actorId: adminId,
      actorRole: "ADMIN",
      reason,
    });

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/products");

    return { success: true, message: `Order updated to ${toStatus}` };
  } catch (error) {
    if (error instanceof OrderServiceError) {
      return { success: false, message: error.message };
    }
    console.error("adminUpdateOrderStatusAction error:", error);
    return { success: false, message: "Failed to update order status" };
  }
}
