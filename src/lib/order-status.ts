import type { OrderStatus, UserRole } from "@/types";

type TransitionRule = {
  to: OrderStatus;
  roles: UserRole[];
};

const TRANSITION_MAP: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    { to: "CONFIRMED", roles: ["ADMIN"] },
    { to: "REJECTED", roles: ["ADMIN"] },
    { to: "CANCELLED", roles: ["USER", "ADMIN"] },
  ],
  CONFIRMED: [
    { to: "SHIPPED", roles: ["ADMIN"] },
    { to: "REJECTED", roles: ["ADMIN"] },
    { to: "CANCELLED", roles: ["USER", "ADMIN"] },
  ],
  SHIPPED: [{ to: "DELIVERED", roles: ["ADMIN"] }],
  DELIVERED: [{ to: "RETURN_REQUESTED", roles: ["USER"] }],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: [
    { to: "RETURNED", roles: ["ADMIN"] },
    { to: "RETURN_REJECTED", roles: ["ADMIN"] },
  ],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const RETURN_WINDOW_DAYS = 7;

export function isReturnWindowOpen(deliveredAt: string | Date | null): boolean {
  if (!deliveredAt) return false;
  const deliveredMs = new Date(deliveredAt).getTime();
  if (Number.isNaN(deliveredMs)) return false;
  const sevenDaysMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() - deliveredMs <= sevenDaysMs;
}

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  role: UserRole,
  deliveredAt: string | Date | null = null
): boolean {
  const rules = TRANSITION_MAP[from] ?? [];
  const match = rules.find((r) => r.to === to && r.roles.includes(role));
  if (!match) return false;

  if (to === "RETURN_REQUESTED") {
    return isReturnWindowOpen(deliveredAt);
  }
  return true;
}

export function getAllowedNextStatuses(
  status: OrderStatus,
  role: UserRole,
  deliveredAt: string | Date | null = null
): OrderStatus[] {
  const rules = TRANSITION_MAP[status] ?? [];
  return rules
    .filter((r) => {
      if (!r.roles.includes(role)) return false;
      if (r.to === "RETURN_REQUESTED") {
        return isReturnWindowOpen(deliveredAt);
      }
      return true;
    })
    .map((r) => r.to);
}

export function reasonRequired(to: OrderStatus): boolean {
  return (
    to === "CANCELLED" ||
    to === "REJECTED" ||
    to === "RETURN_REQUESTED" ||
    to === "RETURNED" ||
    to === "RETURN_REJECTED"
  );
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  RETURN_REJECTED: "Return Rejected",
};

export const ORDER_STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-zinc-200 text-zinc-700",
  REJECTED: "bg-red-100 text-red-700",
  RETURN_REQUESTED: "bg-orange-100 text-orange-800",
  RETURNED: "bg-purple-100 text-purple-800",
  RETURN_REJECTED: "bg-rose-100 text-rose-800",
};
