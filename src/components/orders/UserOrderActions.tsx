"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAllowedNextStatuses } from "@/lib/order-status";
import {
  cancelOrderAction,
  requestReturnAction,
} from "@/actions/order.actions";
import type { OrderStatus } from "@/types";

export function UserOrderActions({
  orderId,
  status,
  deliveredAt,
}: {
  orderId: string;
  status: OrderStatus;
  deliveredAt: string | null;
}) {
  const router = useRouter();
  const allowed = getAllowedNextStatuses(status, "USER", deliveredAt);

  const [activeAction, setActiveAction] = useState<
    "CANCELLED" | "RETURN_REQUESTED" | null
  >(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (allowed.length === 0) return null;

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!activeAction) return;

    setError("");
    setPending(true);

    const res =
      activeAction === "CANCELLED"
        ? await cancelOrderAction(orderId, reason)
        : await requestReturnAction(orderId, reason);

    setPending(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setActiveAction(null);
    setReason("");
    router.refresh();
  }

  return (
    <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-3">
        {allowed.includes("CANCELLED") && (
          <button
            type="button"
            onClick={() => {
              setActiveAction("CANCELLED");
              setError("");
            }}
            className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
          >
            Cancel Order
          </button>
        )}

        {allowed.includes("RETURN_REQUESTED") && (
          <button
            type="button"
            onClick={() => {
              setActiveAction("RETURN_REQUESTED");
              setError("");
            }}
            className="rounded-lg border border-orange-300 bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-800 hover:bg-orange-100"
          >
            Request Return
          </button>
        )}
      </div>

      {activeAction && (
        <form
          onSubmit={handleConfirm}
          className="space-y-3 border-t border-zinc-200 pt-4"
        >
          <p className="text-sm font-semibold text-zinc-900">
            {activeAction === "CANCELLED"
              ? "Confirm Order Cancellation"
              : "Confirm Return Request"}
          </p>
          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}
          <div>
            <label
              htmlFor="order-action-reason"
              className="block text-xs font-medium text-zinc-700"
            >
              Reason (required)
            </label>
            <textarea
              id="order-action-reason"
              required
              minLength={3}
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please tell us why..."
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
            >
              {pending ? "Submitting..." : "Confirm"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setActiveAction(null)}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Dismiss
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
