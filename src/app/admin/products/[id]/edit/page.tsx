import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { requireAdminOrRedirect } from "@/lib/auth-helpers";
import { getProductById } from "@/lib/services/product.service";
import { ProductForm } from "@/components/admin/ProductForm";

async function EditProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  await requireAdminOrRedirect(`/admin/products/${id}/edit`);

  let product;
  try {
    product = await getProductById(id, true);
  } catch {
    notFound();
  }

  return <ProductForm initialProduct={product} />;
}

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          &larr; Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Edit Product</h1>
      </div>
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-xl bg-white" />
        }
      >
        <EditProductContent params={params} />
      </Suspense>
    </div>
  );
}
