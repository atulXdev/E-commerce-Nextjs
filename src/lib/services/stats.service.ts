import "server-only";
import connectDB from "@/lib/mogodb";
import Order from "@/models/Order";
import Product from "@/models/Porduct";
import User from "@/models/User";
import RevenueEntry from "@/models/RevenueEntry";
import { getRevenueDateRanges } from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";

export async function getOrderAndCatalogStats() {
  await connectDB();

  const [
    statusCountsRaw,
    totalProducts,
    totalCustomers,
    lowStockDocs,
    recentOrderDocs,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .select("name stock price category")
      .lean(),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const counts: Record<string, number> = {};
  let totalOrders = 0;
  for (const row of statusCountsRaw) {
    counts[row._id] = row.count;
    totalOrders += row.count;
  }

  return {
    totalOrders,
    pendingOrders: counts["PENDING"] ?? 0,
    inProgressOrders: (counts["CONFIRMED"] ?? 0) + (counts["SHIPPED"] ?? 0),
    deliveredOrders: counts["DELIVERED"] ?? 0,
    cancelledOrRejectedOrders:
      (counts["CANCELLED"] ?? 0) + (counts["REJECTED"] ?? 0),
    returnRequests: counts["RETURN_REQUESTED"] ?? 0,
    totalProducts,
    totalCustomers,
    lowStockProducts: lowStockDocs.map((p) => ({
      _id: String(p._id),
      name: p.name,
      stock: p.stock,
      price: p.price,
      category: p.category,
    })),
    recentOrders: recentOrderDocs.map((d) =>
      serializeOrder(d as unknown as Record<string, unknown>)
    ),
  };
}

async function sumRevenueBetween(start: Date, end?: Date): Promise<number> {
  const match: Record<string, unknown> = {
    createdAt: end ? { $gte: start, $lt: end } : { $gte: start },
  };
  const rows = await RevenueEntry.aggregate<{ total: number }>([
    { $match: match },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return rows[0]?.total ?? 0;
}

export async function getRevenueStats() {
  await connectDB();

  const ranges = getRevenueDateRanges();

  const [today, yesterday, thisWeek, lastWeek, thisMonth, totalRows] =
    await Promise.all([
      sumRevenueBetween(ranges.todayStart),
      sumRevenueBetween(ranges.yesterdayStart, ranges.yesterdayEnd),
      sumRevenueBetween(ranges.thisWeekStart),
      sumRevenueBetween(ranges.lastWeekStart, ranges.lastWeekEnd),
      sumRevenueBetween(ranges.monthStart),
      RevenueEntry.aggregate<{ total: number }>([
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

  return {
    today,
    yesterday,
    thisWeek,
    lastWeek,
    thisMonth,
    total: totalRows[0]?.total ?? 0,
  };
}
