import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { Star, BadgeCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  getProductReviews,
  hasDeliveredPurchase,
} from "@/lib/services/review.service";
import { ReviewFormClient } from "./ReviewFormClient";

async function getCachedReviews(productId: string) {
  "use cache";
  cacheLife({ revalidate: 60 });
  return getProductReviews(productId);
}

export async function ProductReviewsSection({
  productId,
  rating,
  numReviews,
}: {
  productId: string;
  rating: number;
  numReviews: number;
}) {
  await connection();
  const user = await getSessionUser();
  const reviews = await getCachedReviews(productId);

  const canReview = user
    ? await hasDeliveredPurchase(user.id, productId)
    : false;

  const existingReview = user
    ? reviews.find((r) => r.user._id === user.id) ?? null
    : null;

  return (
    <section className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-zinc-900">Customer Reviews</h2>
        <div className="flex items-center gap-1.5 text-sm">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          <span className="font-bold text-zinc-900">{rating.toFixed(1)}</span>
          <span className="text-zinc-500">({numReviews} reviews)</span>
        </div>
      </div>

      {canReview ? (
        <ReviewFormClient
          productId={productId}
          existingReview={existingReview}
        />
      ) : (
        <p className="rounded-lg bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
          Only customers with a delivered order for this product can submit a
          verified review.
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="text-sm text-zinc-500">
          No reviews yet. Be the first verified buyer to review this product.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-100">
          {reviews.map((review) => (
            <li key={review._id} className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-zinc-900">
                    {review.user.name}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    <BadgeCheck className="h-3 w-3" />
                    Verified Purchase
                  </span>
                </div>
                <span className="text-xs text-zinc-400">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < review.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-zinc-300"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-2 text-sm text-zinc-700">{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
