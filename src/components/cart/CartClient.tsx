"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";
import { useCartStore } from "@/lib/stores/cart.store";

export function CartClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const increaseQuantity = useCartStore((s) => s.increaseQuantity);
  const decreaseQuantity = useCartStore((s) => s.decreaseQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  if (!hydrated) {
    return (
      <div className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-white" />
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">
        <h2 className="text-xl font-bold text-zinc-900">Your cart is empty</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Add some products to get started.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = subtotal >= 100 ? 0 : 10;
  const total = subtotal + shippingFee;

  function handleCheckout() {
    if (!isLoggedIn) {
      router.push("/login?callbackUrl=/checkout");
      return;
    }
    router.push("/checkout");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {items.map((item) => (
          <div
            key={`${item.productId}-${item.variant}`}
            className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center"
          >
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
              <Image
                src={
                  item.image ||
                  "https://picsum.photos/seed/placeholder/200/200"
                }
                alt={item.name}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <Link
                href={`/products/${item.productId}`}
                className="font-semibold text-zinc-900 hover:underline"
              >
                {item.name}
              </Link>
              {item.variant && (
                <p className="text-xs text-zinc-500">Variant: {item.variant}</p>
              )}
              <p className="mt-1 text-sm font-medium text-zinc-700">
                ${item.price.toFixed(2)} each
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-lg border border-zinc-300">
                <button
                  type="button"
                  onClick={() =>
                    decreaseQuantity(item.productId, item.variant)
                  }
                  disabled={item.quantity <= 1}
                  className="px-2.5 py-1 text-sm font-semibold disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="w-8 text-center text-sm font-medium">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    increaseQuantity(item.productId, item.variant)
                  }
                  disabled={item.quantity >= item.stock}
                  className="px-2.5 py-1 text-sm font-semibold disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <span className="w-20 text-right text-sm font-bold text-zinc-900">
                ${(item.price * item.quantity).toFixed(2)}
              </span>

              <button
                type="button"
                onClick={() => removeItem(item.productId, item.variant)}
                aria-label={`Remove ${item.name}`}
                className="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={clearCart}
            className="text-sm font-medium text-red-600 hover:underline"
          >
            Clear Cart
          </button>
        </div>
      </div>

      <div className="h-fit rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="text-lg font-bold text-zinc-900">Order Summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-zinc-600">Subtotal</dt>
            <dd className="font-medium text-zinc-900">
              ${subtotal.toFixed(2)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-600">Shipping</dt>
            <dd className="font-medium text-zinc-900">
              {shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}
            </dd>
          </div>
          <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-bold text-zinc-900">
            <dt>Total</dt>
            <dd>${total.toFixed(2)}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleCheckout}
          className="mt-6 w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
