import Link from "next/link";
import { cacheLife } from "next/cache";
import { getCategories } from "@/lib/services/product.service";

async function getCachedCategories() {
  "use cache";
  cacheLife({ revalidate: 60 });
  return getCategories();
}

export default async function CategoriesPage() {
  const categories = await getCachedCategories();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-zinc-900">All Categories</h1>
      <p className="mt-2 text-sm text-zinc-600">
        Browse products by category or subcategory.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => (
          <div
            key={cat.category}
            className="rounded-xl border border-zinc-200 bg-white p-6"
          >
            <Link
              href={`/categories/${cat.category}`}
              className="text-lg font-bold capitalize text-zinc-900 hover:underline"
            >
              {cat.category}
            </Link>
            <p className="mt-1 text-xs text-zinc-500">
              {cat.count} {cat.count === 1 ? "product" : "products"}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {cat.subCategories.map((sub) => (
                <Link
                  key={sub}
                  href={`/categories/${cat.category}/${sub}`}
                  className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium capitalize text-zinc-700 hover:bg-zinc-200"
                >
                  {sub}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
