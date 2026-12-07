import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { getOrderByIdForViewer } from "@/lib/services/order.service";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { UserOrderActions } from "@/components/orders/UserOrderActions";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const user = await requireUserOrRedirect(`/orders/${id}`);
  const order = await getOrderByIdForViewer(
    id,
    user.id,
    user.role === "ADMIN"
  );

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="text-xs font-medium text-zinc-500 hover:text-zinc-900"
          >
            &larr; Back to My Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-zinc-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-zinc-500">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <UserOrderActions
        orderId={order._id}
        status={order.status}
        deliveredAt={order.deliveredAt}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <h2 className="text-sm font-bold text-zinc-900">Shipping Address</h2>
          <p className="mt-2 text-sm text-zinc-600">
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

        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <h2 className="text-sm font-bold text-zinc-900">Payment Summary</h2>
          <dl className="mt-2 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-600">Method</dt>
              <dd className="font-medium">Cash on Delivery (COD)</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-600">Subtotal</dt>
              <dd>${order.subtotal.toFixed(2)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-600">Shipping</dt>
              <dd>
                {order.shippingFee === 0
                  ? "Free"
                  : `$${order.shippingFee.toFixed(2)}`}
              </dd>
            </div>
            <div className="flex justify-between border-t border-zinc-200 pt-2 font-bold text-zinc-900">
              <dt>Total</dt>
              <dd>${order.total.toFixed(2)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-sm font-bold text-zinc-900">Items</h2>
        <ul className="mt-3 divide-y divide-zinc-100 text-sm">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex justify-between py-2.5">
              <div>
                <Link
                  href={`/products/${item.product}`}
                  className="font-medium text-zinc-900 hover:underline"
                >
                  {item.name}
                </Link>
                {item.variant && (
                  <p className="text-xs text-zinc-500">
                    Variant: {item.variant}
                  </p>
                )}
                <p className="text-xs text-zinc-500">
                  Qty: {item.quantity} &times; ${item.price.toFixed(2)}
                </p>
              </div>
              <span className="font-semibold text-zinc-900">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-sm font-bold text-zinc-900">Status Timeline</h2>
        <ol className="mt-4 space-y-4 border-l-2 border-zinc-200 pl-4">
          {order.statusHistory.map((entry, idx) => (
            <li key={idx} className="relative">
              <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-zinc-900" />
              <p className="text-sm font-semibold text-zinc-900">
                {ORDER_STATUS_LABELS[entry.status] ?? entry.status}
              </p>
              {entry.note && (
                <p className="text-xs text-zinc-600">{entry.note}</p>
              )}
              <p className="text-[11px] text-zinc-400">
                {new Date(entry.changedAt).toLocaleString()}
                {entry.role ? ` (${entry.role})` : ""}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-72 animate-pulse rounded-xl border border-zinc-200 bg-white" />
      }
    >
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
