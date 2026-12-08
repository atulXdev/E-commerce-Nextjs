import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { requireAdminOrRedirect } from "@/lib/auth-helpers";
import { getCategories, getProducts } from "@/lib/services/product.service";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";

async function AdminProductsContent({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  await connection();
  await requireAdminOrRedirect("/admin/products");
  const { search = "", category = "", page = "1" } = await searchParams;
  const pageNum = Math.max(1, Number(page) || 1);

  const [{ products, pagination }, categories] = await Promise.all([
    getProducts({
      search: search || undefined,
      category: category || undefined,
      page: pageNum,
      limit: 10,
      includeInactive: true,
    }),
    getCategories(),
  ]);

  return (
    <div className="space-y-6">
      <form
        action="/admin/products"
        method="GET"
        className="flex flex-wrap items-center gap-3"
      >
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search products..."
          className="w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <select
          name="category"
          defaultValue={category}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.category} value={c.category}>
              {c.category}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-slate-100">
                      <Image
                        src={
                          p.images[0] ||
                          "https://picsum.photos/seed/placeholder/100/100"
                        }
                        alt={p.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <span className="font-semibold text-slate-900">
                      {p.name}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize text-slate-600">
                  {p.category}
                </td>
                <td className="px-4 py-3 font-medium">${p.price.toFixed(2)}</td>
                <td className="px-4 py-3">{p.stock}</td>
                <td className="px-4 py-3">{p.rating.toFixed(1)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      p.isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {p.isActive ? "Active" : "Archived"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/products/${p._id}/edit`}
                      className="text-xs font-medium text-slate-900 underline"
                    >
                      Edit
                    </Link>
                    <DeleteProductButton id={p._id} name={p.name} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          {pagination.page > 1 && (
            <Link
              href={`/admin/products?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&page=${pagination.page - 1}`}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              Previous
            </Link>
          )}
          <span className="text-sm text-slate-600">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          {pagination.page < pagination.totalPages && (
            <Link
              href={`/admin/products?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&page=${pagination.page + 1}`}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Manage Products</h1>
        <Link
          href="/admin/products/new"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          + Add Product
        </Link>
      </div>
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl bg-white" />
        }
      >
        <AdminProductsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
