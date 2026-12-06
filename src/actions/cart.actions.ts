"use server";

import { requireUser } from "@/lib/auth-helpers";
import { mergeAndSaveCart, replaceDbCart } from "@/lib/services/cart.service";
import { cartItemInputSchema, type CartItemInput } from "@/lib/validations/cart";
import { z } from "zod";
import type { ActionResult, CartItemDTO } from "@/types";

const itemsArraySchema = z.array(cartItemInputSchema);

export async function syncCartOnLoginAction(
  guestItems: CartItemInput[]
): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const user = await requireUser();
    const parsed = itemsArraySchema.safeParse(guestItems);
    if (!parsed.success) {
      return { success: false, message: "Invalid cart items" };
    }

    const merged = await mergeAndSaveCart(user.id, parsed.data);
    return {
      success: true,
      message: "Cart synced",
      data: merged,
    };
  } catch (error) {
    console.error("syncCartOnLoginAction error:", error);
    return { success: false, message: "Failed to sync cart" };
  }
}

export async function saveCartAction(
  items: CartItemInput[]
): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const user = await requireUser();
    const parsed = itemsArraySchema.safeParse(items);
    if (!parsed.success) {
      return { success: false, message: "Invalid cart items" };
    }

    const saved = await replaceDbCart(user.id, parsed.data);
    return {
      success: true,
      message: "Cart saved",
      data: saved,
    };
  } catch (error) {
    console.error("saveCartAction error:", error);
    return { success: false, message: "Failed to save cart" };
  }
}
