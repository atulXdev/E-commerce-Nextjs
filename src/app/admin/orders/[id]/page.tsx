import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { requireAdminOrRedirect } from "@/lib/auth-helpers";
import { getOrderByIdForViewer } from "@/lib/services/order.service";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { AdminOrderActions } from "@/components/admin/AdminOrderActions";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

async function AdminOrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const admin = await requireAdminOrRedirect(`/admin/orders/${id}`);
  const order = await getOrderByIdForViewer(id, admin.id, true);

  if (!order) {
    notFound();
  }

  const customerName =
    typeof order.user === "object" ? order.user.name : "Customer";
  const customerEmail =
    typeof order.user === "object" ? order.user.email : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            &larr; Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <AdminOrderActions orderId={order._id} status={order.status} />

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900">Customer</h2>
          <p className="mt-2 text-sm font-medium text-slate-800">
            {customerName}
          </p>
          <p className="text-xs text-slate-500">{customerEmail}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900">Shipping Address</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {order.shippingAddress.name}
            <br />
            {order.shippingAddress.address}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.postalCode}
            <br />
            {order.shippingAddress.country} &middot;{" "}
            {order.shippingAddress.phone}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900">Totals (COD)</h2>
          <dl className="mt-2 space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Subtotal</dt>
              <dd>${order.subtotal.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Shipping</dt>
              <dd>${order.shippingFee.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-1 font-bold">
              <dt>Total</dt>
              <dd>${order.total.toFixed(2)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-900">Order Items</h2>
        <ul className="mt-3 divide-y divide-slate-100 text-sm">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex justify-between py-2">
              <div>
                <p className="font-medium text-slate-900">{item.name}</p>
                {item.variant && (
                  <p className="text-xs text-slate-500">
                    Variant: {item.variant}
                  </p>
                )}
                <p className="text-xs text-slate-500">
                  Qty {item.quantity} &times; ${item.price.toFixed(2)}
                </p>
              </div>
              <span className="font-semibold">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-900">Status History</h2>
        <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4">
          {order.statusHistory.map((h, idx) => (
            <li key={idx} className="relative">
              <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-slate-900" />
              <p className="text-sm font-semibold text-slate-900">
                {ORDER_STATUS_LABELS[h.status] ?? h.status}
              </p>
              {h.note && <p className="text-xs text-slate-600">{h.note}</p>}
              <p className="text-[11px] text-slate-400">
                {new Date(h.changedAt).toLocaleString()}
                {h.role ? ` (${h.role})` : ""}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-72 animate-pulse rounded-xl bg-white" />
      }
    >
      <AdminOrderDetailContent params={params} />
    </Suspense>
  );
}
