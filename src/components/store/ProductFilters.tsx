"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

interface CategoryGroup {
  category: string;
  subCategories: string[];
  count: number;
}

export function ProductSidebarFilters({
  categories,
  brands,
}: {
  categories: CategoryGroup[];
  brands: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "";
  const activeSub = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  function updateFilter(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    for (const [key, val] of Object.entries(updates)) {
      if (val) params.set(key, val);
      else params.delete(key);
    }
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function applyPriceFilter(e: React.FormEvent) {
    e.preventDefault();
    updateFilter({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  }

  function clearAll() {
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  }

  return (
    <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-900">
          Filters
        </h2>
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-medium text-zinc-500 hover:text-zinc-900"
        >
          Reset
        </button>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Categories
        </h3>
        <ul className="mt-2 space-y-1">
          <li>
            <button
              type="button"
              onClick={() => updateFilter({ category: null, subCategory: null })}
              className={`w-full rounded-md px-2 py-1 text-left text-sm ${
                !activeCategory
                  ? "bg-zinc-900 font-medium text-white"
                  : "text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              All Categories
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.category}>
              <button
                type="button"
                onClick={() =>
                  updateFilter({ category: cat.category, subCategory: null })
                }
                className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-sm capitalize ${
                  activeCategory === cat.category && !activeSub
                    ? "bg-zinc-900 font-medium text-white"
                    : "text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                <span>{cat.category}</span>
                <span className="text-xs opacity-70">{cat.count}</span>
              </button>
              {cat.subCategories.length > 0 && (
                <ul className="ml-3 mt-1 space-y-0.5 border-l border-zinc-200 pl-2">
                  {cat.subCategories.map((sub) => (
                    <li key={sub}>
                      <button
                        type="button"
                        onClick={() =>
                          updateFilter({
                            category: cat.category,
                            subCategory: sub,
                          })
                        }
                        className={`w-full rounded px-2 py-0.5 text-left text-xs capitalize ${
                          activeCategory === cat.category && activeSub === sub
                            ? "bg-zinc-200 font-semibold text-zinc-900"
                            : "text-zinc-600 hover:bg-zinc-100"
                        }`}
                      >
                        {sub}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Brands
        </h3>
        <select
          aria-label="Filter by brand"
          value={activeBrand}
          onChange={(e) => updateFilter({ brand: e.target.value || null })}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <form onSubmit={applyPriceFilter} className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Price Range
        </h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            aria-label="Minimum price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-2.5 py-1.5 text-sm"
          />
          <span className="text-zinc-400">-</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            aria-label="Maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-2.5 py-1.5 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg border border-zinc-300 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100"
        >
          Apply Price
        </button>
      </form>
    </div>
  );
}
