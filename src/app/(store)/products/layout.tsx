import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { getBrands, getCategories } from "@/lib/services/product.service";
import { ProductSidebarFilters } from "@/components/store/ProductFilters";

async function getSidebarData() {
  "use cache";
  cacheLife({ revalidate: 60 });

  const [categories, brands] = await Promise.all([
    getCategories(),
    getBrands(),
  ]);
  return { categories, brands };
}

async function SidebarWithData() {
  const { categories, brands } = await getSidebarData();
  return <ProductSidebarFilters categories={categories} brands={brands} />;
}

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="w-full shrink-0 lg:w-64">
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl border border-zinc-200 bg-white" />
          }
        >
          <SidebarWithData />
        </Suspense>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
