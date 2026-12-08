import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { requireAdminOrRedirect } from "@/lib/auth-helpers";
import { getAdminOrders } from "@/lib/services/order.service";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

const statusTabs = [
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "ALL", label: "All" },
];

async function AdminOrdersContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  await connection();
  await requireAdminOrRedirect("/admin/orders");
  const { status = "PENDING", search = "", page = "1" } = await searchParams;
  const pageNum = Math.max(1, Number(page) || 1);

  const { orders, pagination } = await getAdminOrders({
    status,
    search,
    page: pageNum,
    limit: 10,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {statusTabs.map((tab) => (
          <Link
            key={tab.key}
            href={`/admin/orders?status=${tab.key}${search ? `&search=${encodeURIComponent(search)}` : ""}`}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              status === tab.key
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <form action="/admin/orders" method="GET" className="flex max-w-md gap-2">
        <input type="hidden" name="status" value={status} />
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search by order # or customer email..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Search
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No orders match this filter.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const customer =
                  typeof order.user === "object"
                    ? `${order.user.name} (${order.user.email})`
                    : order.user;
                const itemCount = order.items.reduce(
                  (sum, i) => sum + i.quantity,
                  0
                );

                return (
                  <tr key={order._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{customer}</td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">{itemCount}</td>
                    <td className="px-4 py-3 font-semibold">
                      ${order.total.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="font-medium text-slate-900 underline"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          {pagination.page > 1 && (
            <Link
              href={`/admin/orders?status=${status}&search=${encodeURIComponent(search)}&page=${pagination.page - 1}`}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              Previous
            </Link>
          )}
          <span className="text-sm text-slate-600">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          {pagination.page < pagination.totalPages && (
            <Link
              href={`/admin/orders?status=${status}&search=${encodeURIComponent(search)}&page=${pagination.page + 1}`}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Manage Orders</h1>
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl bg-white" />
        }
      >
        <AdminOrdersContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
