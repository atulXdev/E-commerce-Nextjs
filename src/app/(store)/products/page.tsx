import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getProducts } from "@/lib/services/product.service";
import { productQuerySchema } from "@/lib/validations/product";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductSearchAndSort } from "@/components/store/ProductSearchAndSort";

type SearchParamsPromise = Promise<Record<string, string | string[] | undefined>>;

function normalizeParams(
  raw: Record<string, string | string[] | undefined>
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string" && v.trim() !== "") {
      out[k] = v;
    }
  }
  return out;
}

async function ProductsList({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  await connection();
  const raw = normalizeParams(await searchParams);
  const parsed = productQuerySchema.safeParse(raw);
  const query = parsed.success
    ? parsed.data
    : { page: 1, limit: 12, sort: "newest" as const };

  const { products, pagination } = await getProducts(query);

  const buildPageHref = (pageNum: number) => {
    const params = new URLSearchParams(raw);
    params.set("page", String(pageNum));
    return `/products?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-zinc-900">Products</h1>
        <p className="text-sm text-zinc-500">
          Showing {products.length} of {pagination.total} products
        </p>
      </div>

      <ProductSearchAndSort />

      {products.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-zinc-900">
            No products found
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Try clearing some filters or searching for a different keyword.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Reset filters
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              {pagination.page > 1 && (
                <Link
                  href={buildPageHref(pagination.page - 1)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Previous
                </Link>
              )}
              <span className="px-3 text-sm text-zinc-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              {pagination.page < pagination.totalPages && (
                <Link
                  href={buildPageHref(pagination.page + 1)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-xl border border-zinc-200 bg-white"
            />
          ))}
        </div>
      }
    >
      <ProductsList searchParams={searchParams} />
    </Suspense>
  );
}
