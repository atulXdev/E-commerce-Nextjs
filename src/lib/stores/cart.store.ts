"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  addItem: (item: CartItemDTO) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
  setItems: (items: CartItemDTO[]) => void;
}

function clampQty(qty: number, stock: number) {
  const max = Math.max(1, stock);
  return Math.min(Math.max(1, qty), max);
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          if (item.stock <= 0) return state;
          const idx = state.items.findIndex(
            (i) => i.productId === item.productId && i.variant === item.variant
          );
          if (idx > -1) {
            const updated = [...state.items];
            const existing = updated[idx];
            updated[idx] = {
              ...existing,
              stock: item.stock,
              price: item.price,
              quantity: clampQty(existing.quantity + item.quantity, item.stock),
            };
            return { items: updated };
          }
          return {
            items: [
              ...state.items,
              {
                ...item,
                quantity: clampQty(item.quantity, item.stock),
              },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),
      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: clampQty(i.quantity + 1, i.stock) }
              : i
          ),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: clampQty(i.quantity - 1, i.stock) }
              : i
          ),
        })),
      clearCart: () => set({ items: [] }),
      setItems: (items) => set({ items }),
    }),
    {
      name: "geomart-cart",
    }
  )
);
