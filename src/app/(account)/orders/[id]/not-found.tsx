import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">
      <h1 className="text-2xl font-bold text-zinc-900">Order not found</h1>
      <p className="mt-2 text-sm text-zinc-600">
        This order does not exist or you do not have permission to view it.
      </p>
      <Link
        href="/orders"
        className="mt-6 inline-block rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
