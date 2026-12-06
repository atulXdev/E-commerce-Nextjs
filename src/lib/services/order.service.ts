import "server-only";
import mongoose from "mongoose";
import connectDB from "@/lib/mogodb";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Porduct";
import RevenueEntry from "@/models/RevenueEntry";
import { clearDbCart } from "@/lib/services/cart.service";
import { canTransition, reasonRequired } from "@/lib/order-status";
import type { CheckoutAddressInput } from "@/lib/validations/order";
import type { OrderDTO, OrderStatus, UserRole } from "@/types";

export class OrderServiceError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function serializeOrder(doc: Record<string, unknown>): OrderDTO {
  const userField = doc.user;
  const serializedUser =
    userField && typeof userField === "object" && "_id" in userField
      ? {
          _id: String((userField as Record<string, unknown>)._id),
          name: String((userField as Record<string, unknown>).name ?? ""),
          email: String((userField as Record<string, unknown>).email ?? ""),
        }
      : String(userField ?? "");

  return {
    _id: String(doc._id),
    orderNumber: String(doc.orderNumber ?? ""),
    user: serializedUser,
    items: Array.isArray(doc.items)
      ? doc.items.map((item: Record<string, unknown>) => ({
          product: String(item.product ?? ""),
          name: String(item.name ?? ""),
          image: String(item.image ?? ""),
          price: Number(item.price ?? 0),
          variant: String(item.variant ?? ""),
          quantity: Number(item.quantity ?? 1),
        }))
      : [],
    shippingAddress: {
      name: String((doc.shippingAddress as Record<string, unknown>)?.name ?? ""),
      phone: String((doc.shippingAddress as Record<string, unknown>)?.phone ?? ""),
      address: String((doc.shippingAddress as Record<string, unknown>)?.address ?? ""),
      city: String((doc.shippingAddress as Record<string, unknown>)?.city ?? ""),
      state: String((doc.shippingAddress as Record<string, unknown>)?.state ?? ""),
      postalCode: String(
        (doc.shippingAddress as Record<string, unknown>)?.postalCode ?? ""
      ),
      country: String(
        (doc.shippingAddress as Record<string, unknown>)?.country ?? ""
      ),
    },
    subtotal: Number(doc.subtotal ?? 0),
    shippingFee: Number(doc.shippingFee ?? 0),
    total: Number(doc.total ?? 0),
    paymentMethod: "COD",
    status: String(doc.status ?? "PENDING") as OrderStatus,
    statusHistory: Array.isArray(doc.statusHistory)
      ? doc.statusHistory.map((h: Record<string, unknown>) => ({
          status: String(h.status ?? "PENDING") as OrderStatus,
          changedBy: h.changedBy ? String(h.changedBy) : undefined,
          role: h.role ? (String(h.role) as UserRole) : undefined,
          note: String(h.note ?? ""),
          changedAt: h.changedAt
            ? new Date(String(h.changedAt)).toISOString()
            : new Date().toISOString(),
        }))
      : [],
    deliveredAt: doc.deliveredAt
      ? new Date(String(doc.deliveredAt)).toISOString()
      : null,
    createdAt: doc.createdAt
      ? new Date(String(doc.createdAt)).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(String(doc.updatedAt)).toISOString()
      : new Date().toISOString(),
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${datePart}-${randPart}`;
}

export async function createOrder(
  userId: string,
  shippingAddress: CheckoutAddressInput
): Promise<OrderDTO> {
  await connectDB();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new Error("EMPTY_CART");
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  for (const item of cart.items) {
    const product = productMap.get(String(item.product));
    if (!product) {
      throw new Error("PRODUCT_UNAVAILABLE");
    }
    if (product.stock < item.quantity) {
      throw new Error(`OUT_OF_STOCK:${product.name}`);
    }
    orderItems.push({
      product: new mongoose.Types.ObjectId(String(product._id)),
      name: product.name,
      image: product.images[0] ?? "",
      price: product.price,
      variant: item.variant ?? "",
      quantity: item.quantity,
    });
  }

  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] =
    [];

  try {
    for (const item of orderItems) {
      const res = await Product.updateOne(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } }
      );

      if (res.modifiedCount === 0) {
        throw new Error(`OUT_OF_STOCK:${item.name}`);
      }
      decremented.push({ productId: item.product, quantity: item.quantity });
    }
  } catch (err) {
    for (const d of decremented) {
      await Product.updateOne(
        { _id: d.productId },
        { $inc: { stock: d.quantity } }
      );
    }
    throw err;
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = subtotal >= 100 ? 0 : 10;
  const total = subtotal + shippingFee;

  const created = await Order.create({
    orderNumber: generateOrderNumber(),
    user: new mongoose.Types.ObjectId(userId),
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
    deliveredAt: null,
  });

  await clearDbCart(userId);

  return serializeOrder(created.toObject() as unknown as Record<string, unknown>);
}

export async function getOrderByIdForViewer(
  orderId: string,
  viewerId: string,
  isAdmin: boolean
): Promise<OrderDTO | null> {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return null;
  }

  const doc = await Order.findById(orderId)
    .populate("user", "name email")
    .lean();
  if (!doc) return null;

  const ownerId =
    doc.user && typeof doc.user === "object" && "_id" in doc.user
      ? String((doc.user as unknown as Record<string, unknown>)._id)
      : String(doc.user);

  if (!isAdmin && ownerId !== viewerId) {
    return null;
  }

  return serializeOrder(doc as unknown as Record<string, unknown>);
}

export async function getUserOrders(
  userId: string,
  filterGroup = "all"
): Promise<OrderDTO[]> {
  await connectDB();

  const filter: Record<string, unknown> = { user: userId };
  if (filterGroup === "active") {
    filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filterGroup === "delivered") {
    filter.status = "DELIVERED";
  } else if (filterGroup === "cancelled") {
    filter.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filterGroup === "returns") {
    filter.status = {
      $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
    };
  }

  const docs = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d as unknown as Record<string, unknown>));
}

export async function getAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectDB();

  const { status = "PENDING", search = "", page = 1, limit = 10 } = params;
  const filter: Record<string, unknown> = {};

  if (status && status !== "ALL") {
    filter.status = status;
  }

  if (search.trim()) {
    const trimmed = search.trim();
    filter.$or = [{ orderNumber: { $regex: trimmed, $options: "i" } }];
  }

  const skip = (page - 1) * limit;

  // Populate user so we can also filter by customer email when searching
  if (search.trim()) {
    const allMatching = await Order.find(
      status && status !== "ALL" ? { status: status as OrderStatus } : {}
    )
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();

    const lower = search.trim().toLowerCase();
    const filtered = allMatching.filter((o) => {
      const orderNum = String(o.orderNumber ?? "").toLowerCase();
      const email =
        o.user && typeof o.user === "object" && "email" in o.user
          ? String((o.user as unknown as Record<string, unknown>).email ?? "").toLowerCase()
          : "";
      return orderNum.includes(lower) || email.includes(lower);
    });

    const total = filtered.length;
    const paged = filtered.slice(skip, skip + limit);
    return {
      orders: paged.map((d) => serializeOrder(d as unknown as Record<string, unknown>)),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((d) => serializeOrder(d as unknown as Record<string, unknown>)),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function transitionOrderStatus(params: {
  orderId: string;
  toStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  reason?: string;
}): Promise<OrderDTO> {
  await connectDB();

  const { orderId, toStatus, actorId, actorRole, reason = "" } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new OrderServiceError("Order not found", 404);
  }

  const order = await Order.findById(orderId).lean();
  if (!order) {
    throw new OrderServiceError("Order not found", 404);
  }

  if (actorRole === "USER" && String(order.user) !== actorId) {
    throw new OrderServiceError("Order not found", 404);
  }

  const currentStatus = order.status as OrderStatus;
  const allowed = canTransition(
    currentStatus,
    toStatus,
    actorRole,
    order.deliveredAt ?? null
  );

  if (!allowed) {
    throw new OrderServiceError(
      `Transition from ${currentStatus} to ${toStatus} is not allowed`,
      409
    );
  }

  const trimmedReason = reason.trim();
  if (reasonRequired(toStatus) && trimmedReason.length < 3) {
    throw new OrderServiceError(
      "A reason (at least 3 characters) is required for this action",
      400
    );
  }

  const setFields: Record<string, unknown> = { status: toStatus };
  if (toStatus === "DELIVERED") {
    setFields.deliveredAt = new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: currentStatus },
    {
      $set: setFields,
      $push: {
        statusHistory: {
          status: toStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: trimmedReason || `Status updated to ${toStatus}`,
          changedAt: new Date(),
        },
      },
    },
    { returnDocument: "after" }
  )
    .populate("user", "name email")
    .lean();

  if (!updated) {
    throw new OrderServiceError(
      "Order status changed concurrently. Please refresh and try again.",
      409
    );
  }

  // Restore stock on CANCELLED, REJECTED, or RETURNED
  if (
    toStatus === "CANCELLED" ||
    toStatus === "REJECTED" ||
    toStatus === "RETURNED"
  ) {
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }
  }

  // Record revenue ledger entries
  if (toStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: order._id,
      type: "SALE",
      amount: order.total,
    });
  } else if (toStatus === "RETURNED") {
    await RevenueEntry.create({
      order: order._id,
      type: "REFUND",
      amount: -order.total,
    });
  }

  return serializeOrder(updated as unknown as Record<string, unknown>);
}
