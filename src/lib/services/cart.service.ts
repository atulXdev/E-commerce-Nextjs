import "server-only";
import mongoose from "mongoose";
import connectDB from "@/lib/mogodb";
import Cart from "@/models/Cart";
import Product from "@/models/Porduct";
import type { CartItemDTO } from "@/types";
import type { CartItemInput } from "@/lib/validations/cart";

async function hydrateValidCartItems(
  rawItems: { productId: string; variant: string; quantity: number }[]
): Promise<{
  dbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[];
  dtoItems: CartItemDTO[];
}> {
  const validIds = rawItems
    .map((i) => i.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validIds.length === 0) {
    return { dbItems: [], dtoItems: [] };
  }

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const mergedMap = new Map<
    string,
    { product: mongoose.Types.ObjectId; variant: string; quantity: number; dto: CartItemDTO }
  >();

  for (const item of rawItems) {
    const product = productMap.get(item.productId);
    if (!product) continue;

    const key = `${item.productId}::${item.variant}`;
    const existing = mergedMap.get(key);
    const combinedQty = (existing?.quantity ?? 0) + item.quantity;
    const clampedQty = Math.min(Math.max(1, combinedQty), product.stock);

    mergedMap.set(key, {
      product: new mongoose.Types.ObjectId(item.productId),
      variant: item.variant,
      quantity: clampedQty,
      dto: {
        productId: String(product._id),
        name: product.name,
        price: product.price,
        image: product.images[0] ?? "",
        variant: item.variant,
        quantity: clampedQty,
        stock: product.stock,
      },
    });
  }

  const entries = Array.from(mergedMap.values());
  return {
    dbItems: entries.map((e) => ({
      product: e.product,
      variant: e.variant,
      quantity: e.quantity,
    })),
    dtoItems: entries.map((e) => e.dto),
  };
}

export async function getDbCart(userId: string): Promise<CartItemDTO[]> {
  await connectDB();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) return [];

  const raw = cart.items.map((item) => ({
    productId: String(item.product),
    variant: item.variant ?? "",
    quantity: item.quantity,
  }));

  const { dtoItems } = await hydrateValidCartItems(raw);
  return dtoItems;
}

export async function mergeAndSaveCart(
  userId: string,
  guestItems: CartItemInput[]
): Promise<CartItemDTO[]> {
  await connectDB();

  const existingCart = await Cart.findOne({ user: userId }).lean();
  const existingRaw = (existingCart?.items ?? []).map((item) => ({
    productId: String(item.product),
    variant: item.variant ?? "",
    quantity: item.quantity,
  }));

  const combined = [
    ...existingRaw,
    ...guestItems.map((g) => ({
      productId: g.productId,
      variant: g.variant ?? "",
      quantity: g.quantity,
    })),
  ];

  const { dbItems, dtoItems } = await hydrateValidCartItems(combined);

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, returnDocument: "after" }
  );

  return dtoItems;
}

export async function replaceDbCart(
  userId: string,
  items: CartItemInput[]
): Promise<CartItemDTO[]> {
  await connectDB();

  const raw = items.map((i) => ({
    productId: i.productId,
    variant: i.variant ?? "",
    quantity: i.quantity,
  }));

  const { dbItems, dtoItems } = await hydrateValidCartItems(raw);

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, returnDocument: "after" }
  );

  return dtoItems;
}

export async function clearDbCart(userId: string): Promise<void> {
  await connectDB();
  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
}
