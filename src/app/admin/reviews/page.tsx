import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminOrRedirect } from "@/lib/auth-helpers";
import { getAllReviewsForAdmin } from "@/lib/services/review.service";
import { AdminDeleteReviewButton } from "@/components/admin/AdminDeleteReviewButton";

async function AdminReviewsContent() {
  await connection();
  await requireAdminOrRedirect("/admin/reviews");
  const reviews = await getAllReviewsForAdmin();

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Rating</th>
            <th className="px-4 py-3">Comment</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {reviews.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                No reviews yet.
              </td>
            </tr>
          ) : (
            reviews.map((r) => (
              <tr key={r._id}>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {r.productName}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {r.userName} ({r.userEmail})
                </td>
                <td className="px-4 py-3 font-semibold">{r.rating} / 5</td>
                <td className="max-w-xs truncate px-4 py-3 text-slate-600">
                  {r.comment}
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(r.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <AdminDeleteReviewButton
                    reviewId={r._id}
                    productId={r.productId}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminReviewsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Manage Reviews</h1>
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-xl bg-white" />
        }
      >
        <AdminReviewsContent />
      </Suspense>
    </div>
  );
}
