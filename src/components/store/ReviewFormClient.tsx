"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteReviewAction, saveReviewAction } from "@/actions/review.actions";

export function ReviewFormClient({
  productId,
  existingReview,
}: {
  productId: string;
  existingReview?: { _id: string; rating: number; comment: string } | null;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setMessage("");
    setIsError(false);

    const res = await saveReviewAction(productId, { rating, comment });
    setPending(false);
    setMessage(res.message);
    setIsError(!res.success);

    if (res.success) {
      router.refresh();
    }
  }

  async function handleDelete() {
    if (!existingReview) return;
    setPending(true);
    const res = await deleteReviewAction(existingReview._id, productId);
    setPending(false);
    setMessage(res.message);
    setIsError(!res.success);

    if (res.success) {
      setComment("");
      setRating(5);
      router.refresh();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50 p-5"
    >
      <h3 className="text-sm font-bold text-zinc-900">
        {existingReview ? "Edit Your Verified Review" : "Write a Verified Review"}
      </h3>

      {message && (
        <p
          role="alert"
          className={`text-xs font-medium ${
            isError ? "text-red-600" : "text-emerald-700"
          }`}
        >
          {message}
        </p>
      )}

      <div>
        <label
          htmlFor="review-rating"
          className="block text-xs font-medium text-zinc-700"
        >
          Rating (1 to 5)
        </label>
        <select
          id="review-rating"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="mt-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm"
        >
          <option value={5}>5 - Excellent</option>
          <option value={4}>4 - Good</option>
          <option value={3}>3 - Average</option>
          <option value={2}>2 - Fair</option>
          <option value={1}>1 - Poor</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="review-comment"
          className="block text-xs font-medium text-zinc-700"
        >
          Your Review
        </label>
        <textarea
          id="review-comment"
          required
          minLength={5}
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience with this product..."
          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
        >
          {pending
            ? "Saving..."
            : existingReview
              ? "Update Review"
              : "Submit Review"}
        </button>

        {existingReview && (
          <button
            type="button"
            disabled={pending}
            onClick={handleDelete}
            className="rounded-lg border border-red-300 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            Delete Review
          </button>
        )}
      </div>
    </form>
  );
}
