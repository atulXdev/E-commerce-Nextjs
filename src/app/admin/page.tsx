import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { requireAdminOrRedirect } from "@/lib/auth-helpers";
import {
  getOrderAndCatalogStats,
  getRevenueStats,
} from "@/lib/services/stats.service";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

function StatCard({
  label,
  value,
  accent = "text-slate-900",
}: {
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className={`mt-2 text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}

async function RevenueCardsSection() {
  await connection();
  const rev = await getRevenueStats();

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
        Revenue Ledger (IST)
      </h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <StatCard label="Today" value={`$${rev.today.toFixed(2)}`} accent="text-emerald-700" />
        <StatCard label="Yesterday" value={`$${rev.yesterday.toFixed(2)}`} />
        <StatCard label="This Week" value={`$${rev.thisWeek.toFixed(2)}`} />
        <StatCard label="Last Week" value={`$${rev.lastWeek.toFixed(2)}`} />
        <StatCard label="This Month" value={`$${rev.thisMonth.toFixed(2)}`} />
        <StatCard label="Total Net" value={`$${rev.total.toFixed(2)}`} />
      </div>
    </section>
  );
}

async function DashboardOverview() {
  await connection();
  await requireAdminOrRedirect("/admin");
  const stats = await getOrderAndCatalogStats();

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Order &amp; Catalog Overview
        </h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total Orders" value={stats.totalOrders} />
          <StatCard
            label="Pending Orders"
            value={stats.pendingOrders}
            accent="text-amber-600"
          />
          <StatCard
            label="In Progress"
            value={stats.inProgressOrders}
            accent="text-blue-700"
          />
          <StatCard
            label="Delivered"
            value={stats.deliveredOrders}
            accent="text-emerald-700"
          />
          <StatCard
            label="Cancelled / Rejected"
            value={stats.cancelledOrRejectedOrders}
            accent="text-red-600"
          />
          <StatCard
            label="Return Requests"
            value={stats.returnRequests}
            accent="text-orange-600"
          />
          <StatCard label="Active Products" value={stats.totalProducts} />
          <StatCard label="Customers" value={stats.totalCustomers} />
        </div>
      </section>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl bg-white"
              />
            ))}
          </div>
        }
      >
        <RevenueCardsSection />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-400">
                <tr>
                  <th className="py-2">Order</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  stats.recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td className="py-2.5 font-medium">
                        <Link
                          href={`/admin/orders/${o._id}`}
                          className="underline hover:text-slate-700"
                        >
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 text-slate-600">
                        {typeof o.user === "object" ? o.user.name : o.user}
                      </td>
                      <td className="py-2.5 font-semibold">
                        ${o.total.toFixed(2)}
                      </td>
                      <td className="py-2.5">
                        <OrderStatusBadge status={o.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Low Stock (&le; 5)
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Manage
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              All products have healthy stock levels.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 text-sm">
              {stats.lowStockProducts.map((p) => (
                <li
                  key={p._id}
                  className="flex items-center justify-between py-2.5"
                >
                  <Link
                    href={`/admin/products/${p._id}/edit`}
                    className="truncate pr-3 font-medium text-slate-800 hover:underline"
                  >
                    {p.name}
                  </Link>
                  <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-xl bg-white" />
        }
      >
        <DashboardOverview />
      </Suspense>
    </div>
  );
}
