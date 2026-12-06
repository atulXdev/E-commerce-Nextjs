"use client";

import { Heart } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export function WishlistButton({
  productId,
  className = "",
}: {
  productId: string;
  className?: string;
}) {
  const hydrated = useHydrated();
  const toggle = useWishlistStore((s) => s.toggle);
  const isSaved = useWishlistStore((s) => s.productIds.includes(productId));

  const active = hydrated && isSaved;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggle(productId);
      }}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      className={`rounded-full border border-zinc-200 bg-white/90 p-2 text-zinc-700 transition hover:bg-white ${className}`}
    >
      <Heart
        className={`h-4 w-4 ${active ? "fill-red-500 text-red-500" : ""}`}
      />
    </button>
  );
}
