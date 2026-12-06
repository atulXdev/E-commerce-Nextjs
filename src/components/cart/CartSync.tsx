"use client";

import { useEffect, useRef } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncCartOnLoginAction } from "@/actions/cart.actions";

const SYNC_KEY = "geomart-cart-synced-user";

export function CartSync({ userId }: { userId: string | null }) {
  const hydrated = useHydrated();
  const syncingRef = useRef(false);
  const readyForDbUpdatesRef = useRef(false);

  useEffect(() => {
    if (!hydrated) return;

    if (!userId) {
      readyForDbUpdatesRef.current = false;
      sessionStorage.removeItem(SYNC_KEY);
      return;
    }

    const alreadySyncedUser = sessionStorage.getItem(SYNC_KEY);
    if (alreadySyncedUser === userId) {
      readyForDbUpdatesRef.current = true;
      return;
    }

    if (syncingRef.current) return;
    syncingRef.current = true;

    const localItems = useCartStore.getState().items.map((item) => ({
      productId: item.productId,
      variant: item.variant,
      quantity: item.quantity,
    }));

    syncCartOnLoginAction(localItems)
      .then((res) => {
        if (res.success && res.data) {
          useCartStore.getState().setItems(res.data);
          sessionStorage.setItem(SYNC_KEY, userId);
          readyForDbUpdatesRef.current = true;
        }
      })
      .finally(() => {
        syncingRef.current = false;
      });
  }, [hydrated, userId]);

  useEffect(() => {
    if (!hydrated || !userId) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsubscribe = useCartStore.subscribe((state) => {
      if (!readyForDbUpdatesRef.current) return;

      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        const payload = state.items.map((item) => ({
          productId: item.productId,
          variant: item.variant,
          quantity: item.quantity,
        }));
        fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: payload, mode: "replace" }),
        }).catch(() => {});
      }, 250);
    });

    return () => {
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
  }, [hydrated, userId]);

  return null;
}
