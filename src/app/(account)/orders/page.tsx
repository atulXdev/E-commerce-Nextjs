import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { getUserOrders } from "@/lib/services/order.service";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

const filterTabs = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
];

async function OrdersListContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await connection();
  const user = await requireUserOrRedirect("/orders");
  const { status = "all" } = await searchParams;
  const orders = await getUserOrders(user.id, status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "all" ? "/orders" : `/orders?status=${tab.key}`}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
              status === tab.key
                ? "bg-zinc-900 text-white"
                : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-zinc-900">
            No orders found
          </p>
          <p className="mt-1 text-sm text-zinc-600">
            You haven&apos;t placed any orders in this category yet.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order._id}
              href={`/orders/${order._id}`}
              className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-400 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-semibold text-zinc-900">
                  {order.orderNumber}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {new Date(order.createdAt).toLocaleDateString()} &middot;{" "}
                  {order.items.reduce((s, i) => s + i.quantity, 0)} items
                </p>
              </div>

              <div className="flex items-center gap-4">
                <OrderStatusBadge status={order.status} />
                <span className="text-base font-bold text-zinc-900">
                  ${order.total.toFixed(2)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900">My Orders</h1>
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-white" />
        }
      >
        <OrdersListContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
