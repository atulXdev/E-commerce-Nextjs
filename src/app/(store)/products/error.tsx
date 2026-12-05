"use client";

export default function ProductsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
      <h2 className="text-lg font-bold text-zinc-900">
        Something went wrong loading products
      </h2>
      <p className="mt-1 text-sm text-zinc-600">
        Please try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
      >
        Try again
      </button>
    </div>
  );
}
