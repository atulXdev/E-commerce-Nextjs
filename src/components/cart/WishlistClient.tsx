"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { ProductDTO } from "@/types";

export function WishlistClient() {
  const hydrated = useHydrated();
  const productIds = useWishlistStore((s) => s.productIds);
  const remove = useWishlistStore((s) => s.remove);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated || productIds.length === 0) return;

    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      const list = await Promise.all(
        productIds.map((id) =>
          fetch(`/api/products/${id}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => (data?.product as ProductDTO) ?? null)
            .catch(() => null)
        )
      );
      if (!cancelled) {
        setProducts(list.filter((p): p is ProductDTO => p !== null));
        setLoading(false);
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [hydrated, productIds]);

  const visibleProducts = products.filter((p) => productIds.includes(p._id));

  if (!hydrated || (loading && productIds.length > 0)) {
    return (
      <div className="h-48 animate-pulse rounded-xl border border-zinc-200 bg-white" />
    );
  }

  if (productIds.length === 0 || visibleProducts.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center">
        <p className="text-base font-semibold text-zinc-900">
          Your wishlist is empty
        </p>
        <p className="mt-1 text-sm text-zinc-600">
          Tap the heart icon on any product to save it here.
        </p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {visibleProducts.map((product) => (
        <div
          key={product._id}
          className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white"
        >
          <Link
            href={`/products/${product._id}`}
            className="relative aspect-square bg-zinc-100"
          >
            <Image
              src={
                product.images[0] ||
                "https://picsum.photos/seed/placeholder/400/400"
              }
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          </Link>
          <div className="flex flex-1 flex-col p-4">
            <Link
              href={`/products/${product._id}`}
              className="font-semibold text-zinc-900 hover:underline"
            >
              {product.name}
            </Link>
            <p className="mt-1 text-sm font-bold text-zinc-900">
              ${product.price.toFixed(2)}
            </p>
            <div className="mt-auto flex items-center justify-between pt-4">
              <Link
                href={`/products/${product._id}`}
                className="text-xs font-semibold text-zinc-900 underline"
              >
                View Product
              </Link>
              <button
                type="button"
                onClick={() => remove(product._id)}
                aria-label={`Remove ${product.name} from wishlist`}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
