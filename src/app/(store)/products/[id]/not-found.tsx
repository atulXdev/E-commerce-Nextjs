import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">
      <h1 className="text-2xl font-bold text-zinc-900">Product not found</h1>
      <p className="mt-2 text-sm text-zinc-600">
        The product you are looking for does not exist or is no longer
        available.
      </p>
      <Link
        href="/products"
        className="mt-6 inline-block rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
      >
        Browse all products
      </Link>
    </div>
  );
}
