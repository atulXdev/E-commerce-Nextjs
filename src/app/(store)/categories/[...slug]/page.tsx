import { Suspense } from "react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { getProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

async function getCategoryProducts(category: string, subCategory?: string) {
  "use cache";
  cacheLife({ revalidate: 60 });

  return getProducts({
    category,
    subCategory,
    limit: 24,
  });
}

async function CategoryProductsContent({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = slug[0];
  const subCategory = slug[1];

  const { products } = await getCategoryProducts(category, subCategory);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-500">
        <Link href="/categories" className="hover:text-zinc-900">
          Categories
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${category}`}
          className="capitalize hover:text-zinc-900"
        >
          {category}
        </Link>
        {subCategory && (
          <>
            <span>/</span>
            <span className="font-medium capitalize text-zinc-900">
              {subCategory}
            </span>
          </>
        )}
      </div>

      <h1 className="text-3xl font-bold capitalize text-zinc-900">
        {subCategory ? `${category} — ${subCategory}` : category}
      </h1>

      {products.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-zinc-900">
            No products in this category yet
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
          >
            View all products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-zinc-500">
          Loading category products...
        </div>
      }
    >
      <CategoryProductsContent params={params} />
    </Suspense>
  );
}
