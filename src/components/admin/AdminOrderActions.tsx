"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  getAllowedNextStatuses,
  ORDER_STATUS_LABELS,
  reasonRequired,
} from "@/lib/order-status";
import { adminUpdateOrderStatusAction } from "@/actions/admin-order.actions";
import type { OrderStatus } from "@/types";

const ACTION_BUTTON_LABELS: Partial<Record<OrderStatus, string>> = {
  CONFIRMED: "Confirm Order",
  SHIPPED: "Mark Shipped",
  DELIVERED: "Mark Delivered",
  REJECTED: "Reject Order",
  CANCELLED: "Cancel Order",
  RETURNED: "Approve Return",
  RETURN_REJECTED: "Reject Return",
};

export function AdminOrderActions({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) {
  const router = useRouter();
  const allowed = getAllowedNextStatuses(status, "ADMIN");

  const [selectedNext, setSelectedNext] = useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (allowed.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
        This order is in a terminal state ({ORDER_STATUS_LABELS[status]}) and
        cannot be modified further.
      </div>
    );
  }

  async function submitTransition(target: OrderStatus, note: string) {
    setError("");
    setPending(true);
    const res = await adminUpdateOrderStatusAction(orderId, target, note);
    setPending(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setSelectedNext(null);
    setReason("");
    router.refresh();
  }

  function handleClick(nextStatus: OrderStatus) {
    setError("");
    if (reasonRequired(nextStatus)) {
      setSelectedNext(nextStatus);
      return;
    }
    submitTransition(nextStatus, "");
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Allowed Actions
      </p>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {allowed.map((next) => {
          const isDestructive =
            next === "REJECTED" ||
            next === "CANCELLED" ||
            next === "RETURN_REJECTED";

          return (
            <button
              key={next}
              type="button"
              disabled={pending}
              onClick={() => handleClick(next)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${
                isDestructive
                  ? "border border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              {ACTION_BUTTON_LABELS[next] ?? ORDER_STATUS_LABELS[next]}
            </button>
          );
        })}
      </div>

      {selectedNext && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitTransition(selectedNext, reason);
          }}
          className="space-y-3 border-t border-slate-200 pt-4"
        >
          <p className="text-sm font-semibold text-slate-900">
            Confirm:{" "}
            {ACTION_BUTTON_LABELS[selectedNext] ??
              ORDER_STATUS_LABELS[selectedNext]}
          </p>
          <div>
            <label
              htmlFor="admin-reason"
              className="block text-xs font-medium text-slate-700"
            >
              Reason (required)
            </label>
            <textarea
              id="admin-reason"
              required
              minLength={3}
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for this status change..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {pending ? "Updating..." : "Confirm Update"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setSelectedNext(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
