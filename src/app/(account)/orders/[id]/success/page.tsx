import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CheckCircle2 } from "lucide-react";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { getOrderByIdForViewer } from "@/lib/services/order.service";
import { ClearCartOnMount } from "@/components/cart/ClearCartOnMount";

async function OrderSuccessContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const user = await requireUserOrRedirect(`/orders/${id}/success`);
  const order = await getOrderByIdForViewer(
    id,
    user.id,
    user.role === "ADMIN"
  );

  if (!order) {
    notFound();
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-8">
      <ClearCartOnMount />

      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-8 w-8 text-emerald-600" />
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            Order Placed Successfully
          </h1>
          <p className="text-sm text-zinc-600">
            Order Number:{" "}
            <span className="font-semibold text-zinc-900">
              {order.orderNumber}
            </span>{" "}
            &middot; Status:{" "}
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
              Pending
            </span>
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 border-t border-zinc-200 pt-6 sm:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">
            Shipping Address
          </h2>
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

        <div>
          <h2 className="text-sm font-semibold text-zinc-900">Payment Total</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Method: Cash on Delivery (COD)
          </p>
          <p className="mt-1 text-xl font-bold text-zinc-900">
            ${order.total.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="mt-6 border-t border-zinc-200 pt-6">
        <h2 className="text-sm font-semibold text-zinc-900">Items</h2>
        <ul className="mt-2 divide-y divide-zinc-100 text-sm">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex justify-between py-2">
              <span>
                {item.name}
                {item.variant ? ` (${item.variant})` : ""} &times;{" "}
                {item.quantity}
              </span>
              <span className="font-medium">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-white" />
      }
    >
      <OrderSuccessContent params={params} />
    </Suspense>
  );
}
