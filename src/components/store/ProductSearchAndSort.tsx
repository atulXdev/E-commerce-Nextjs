"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

export function ProductSearchAndSort() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const sort = searchParams.get("sort") ?? "newest";

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (search.trim()) params.set("search", search.trim());
    else params.delete("search");
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function handleSortChange(nextSort: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (nextSort && nextSort !== "newest") params.set("sort", nextSort);
    else params.delete("sort");
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search products, brands..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white py-2 pl-9 pr-20 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
        />
        <button
          type="submit"
          className="absolute right-1.5 top-1.5 rounded-md bg-zinc-900 px-3 py-1 text-xs font-medium text-white hover:bg-zinc-800"
        >
          Search
        </button>
      </form>

      <div className="flex items-center gap-2">
        <label htmlFor="sort-select" className="text-xs font-medium text-zinc-600">
          Sort by:
        </label>
        <select
          id="sort-select"
          value={sort}
          onChange={(e) => handleSortChange(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>
    </div>
  );
}
