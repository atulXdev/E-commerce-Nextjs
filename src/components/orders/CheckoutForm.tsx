"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  checkoutAddressSchema,
  type CheckoutAddressFormValues,
} from "@/lib/validations/order";
import { placeOrderAction } from "@/actions/order.actions";
import { useHydrated } from "@/hooks/useHydrated";
import { useCartStore } from "@/lib/stores/cart.store";

export function CheckoutForm({ defaultName }: { defaultName: string }) {
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutAddressFormValues>({
    resolver: zodResolver(checkoutAddressSchema),
    defaultValues: {
      name: defaultName,
      phone: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
      country: "India",
    },
  });

  if (!hydrated) {
    return (
      <div className="h-72 animate-pulse rounded-xl border border-zinc-200 bg-white" />
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center">
        <p className="text-base font-semibold text-zinc-900">
          Your cart is empty
        </p>
        <p className="mt-1 text-sm text-zinc-600">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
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

  async function onSubmit(values: CheckoutAddressFormValues) {
    setServerError("");
    const result = await placeOrderAction(values);
    if (result && !result.success) {
      setServerError(result.message);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 lg:col-span-2"
      >
        <h2 className="text-lg font-bold text-zinc-900">Shipping Address</h2>

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkout-name"
              className="block text-sm font-medium text-zinc-800"
            >
              Full Name
            </label>
            <input
              id="checkout-name"
              type="text"
              {...register("name")}
              aria-describedby={errors.name ? "checkout-name-err" : undefined}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            {errors.name && (
              <p
                id="checkout-name-err"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="block text-sm font-medium text-zinc-800"
            >
              Phone Number
            </label>
            <input
              id="checkout-phone"
              type="tel"
              {...register("phone")}
              aria-describedby={errors.phone ? "checkout-phone-err" : undefined}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            {errors.phone && (
              <p
                id="checkout-phone-err"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="checkout-address"
            className="block text-sm font-medium text-zinc-800"
          >
            Address Line
          </label>
          <input
            id="checkout-address"
            type="text"
            {...register("address")}
            aria-describedby={
              errors.address ? "checkout-address-err" : undefined
            }
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
          {errors.address && (
            <p
              id="checkout-address-err"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {errors.address.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkout-city"
              className="block text-sm font-medium text-zinc-800"
            >
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              {...register("city")}
              aria-describedby={errors.city ? "checkout-city-err" : undefined}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            {errors.city && (
              <p
                id="checkout-city-err"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="block text-sm font-medium text-zinc-800"
            >
              State
            </label>
            <input
              id="checkout-state"
              type="text"
              {...register("state")}
              aria-describedby={errors.state ? "checkout-state-err" : undefined}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            {errors.state && (
              <p
                id="checkout-state-err"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {errors.state.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkout-postal"
              className="block text-sm font-medium text-zinc-800"
            >
              Pincode / Postal Code
            </label>
            <input
              id="checkout-postal"
              type="text"
              {...register("postalCode")}
              aria-describedby={
                errors.postalCode ? "checkout-postal-err" : undefined
              }
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            {errors.postalCode && (
              <p
                id="checkout-postal-err"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {errors.postalCode.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-country"
              className="block text-sm font-medium text-zinc-800"
            >
              Country
            </label>
            <input
              id="checkout-country"
              type="text"
              {...register("country")}
              aria-describedby={
                errors.country ? "checkout-country-err" : undefined
              }
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            {errors.country && (
              <p
                id="checkout-country-err"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {errors.country.message}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
          <p className="text-sm font-semibold text-zinc-900">Payment Method</p>
          <p className="mt-1 text-xs text-zinc-600">
            Cash on Delivery (COD) — Pay when your order arrives at your
            doorstep.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Placing Order..." : "Place Order (Cash on Delivery)"}
        </button>
      </form>

      <div className="h-fit rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="text-lg font-bold text-zinc-900">Order Summary</h2>
        <ul className="mt-4 divide-y divide-zinc-100 text-sm">
          {items.map((item) => (
            <li
              key={`${item.productId}-${item.variant}`}
              className="flex justify-between py-2"
            >
              <span className="text-zinc-700">
                {item.name} &times; {item.quantity}
              </span>
              <span className="font-medium text-zinc-900">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-zinc-600">Subtotal</dt>
            <dd className="font-medium">${subtotal.toFixed(2)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-600">Shipping</dt>
            <dd className="font-medium">
              {shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}
            </dd>
          </div>
          <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-bold">
            <dt>Total</dt>
            <dd>${total.toFixed(2)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
