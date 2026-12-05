"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProductDTO } from "@/types";
import { useCartStore } from "@/lib/stores/cart.store";
import { WishlistButton } from "@/components/cart/WishlistButton";

export function ProductDetailControls({ product }: { product: ProductDTO }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[0]?.value ?? ""
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const isOutOfStock = product.stock <= 0;

  function handleAddToCart() {
    if (isOutOfStock) return;
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "",
      variant: selectedVariant,
      quantity,
      stock: product.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-3">
        <div className="relative aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
          <Image
            src={
              product.images[selectedImage] ||
              "https://picsum.photos/seed/placeholder/600/600"
            }
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            priority
          />
        </div>
        {product.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {product.images.map((img, idx) => (
              <button
                key={img + idx}
                type="button"
                onClick={() => setSelectedImage(idx)}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                  selectedImage === idx
                    ? "border-zinc-900"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`${product.name} ${idx + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          {product.brand} &middot; {product.category} / {product.subCategory}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-zinc-900 sm:text-3xl">
          {product.name}
        </h1>

        <div className="mt-3 flex items-center gap-3">
          <span className="text-2xl font-bold text-zinc-900">
            ${product.price.toFixed(2)}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isOutOfStock
                ? "bg-red-100 text-red-700"
                : "bg-emerald-100 text-emerald-700"
            }`}
          >
            {isOutOfStock ? "Out of stock" : `${product.stock} in stock`}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-zinc-600">
          {product.description}
        </p>

        {product.variants.length > 0 && (
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              {product.variants[0].name}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.value}
                  type="button"
                  onClick={() => setSelectedVariant(v.value)}
                  className={`rounded-lg border px-3 py-1.5 text-sm transition ${
                    selectedVariant === v.value
                      ? "border-zinc-900 bg-zinc-900 font-medium text-white"
                      : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-500"
                  }`}
                >
                  {v.value}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-zinc-300 bg-white">
            <button
              type="button"
              disabled={isOutOfStock || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3 py-2 text-sm font-semibold text-zinc-700 disabled:opacity-40"
              aria-label="Decrease quantity"
            >
              -
            </button>
            <span className="w-10 text-center text-sm font-medium">
              {quantity}
            </span>
            <button
              type="button"
              disabled={isOutOfStock || quantity >= product.stock}
              onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
              className="px-3 py-2 text-sm font-semibold text-zinc-700 disabled:opacity-40"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="flex-1 rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            {isOutOfStock
              ? "Out of stock"
              : added
                ? "Added to Cart!"
                : "Add to Cart"}
          </button>

          <WishlistButton productId={product._id} className="p-2.5" />
        </div>
      </div>
    </div>
  );
}
