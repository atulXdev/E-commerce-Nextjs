import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import type { ProductDTO } from "@/types";
import { WishlistButton } from "@/components/cart/WishlistButton";

export function ProductCard({ product }: { product: ProductDTO }) {
  const imageSrc = product.images[0] || "https://picsum.photos/seed/placeholder/600/600";

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-zinc-100">
        <Link href={`/products/${product._id}`} className="block h-full w-full">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>
        <WishlistButton
          productId={product._id}
          className="absolute right-3 top-3"
        />
        {product.stock <= 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">
            Out of stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
          {product.brand}
        </p>
        <Link
          href={`/products/${product._id}`}
          className="mt-1 line-clamp-1 text-sm font-semibold text-zinc-900 hover:underline"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1 text-xs text-zinc-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-zinc-900">
            {product.rating.toFixed(1)}
          </span>
          <span>({product.numReviews})</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-base font-bold text-zinc-900">
            ${product.price.toFixed(2)}
          </span>
          <Link
            href={`/products/${product._id}`}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            View
          </Link>
        </div>
      </div>
    </div>
  );
}
