import "server-only";
import mongoose from "mongoose";
import connectDB from "@/lib/mogodb";
import Order from "@/models/Order";
import Product from "@/models/Porduct";
import Review from "@/models/Review";
import type { ReviewDTO } from "@/types";
import type { ReviewInput } from "@/lib/validations/review";

export class ReviewServiceError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function recalculateProductRating(productId: string) {
  await connectDB();

  const objectId = new mongoose.Types.ObjectId(productId);
  const rows = await Review.aggregate<{ avgRating: number; count: number }>([
    { $match: { product: objectId } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const rating = rows[0] ? Math.round(rows[0].avgRating * 10) / 10 : 0;
  const numReviews = rows[0]?.count ?? 0;

  await Product.findByIdAndUpdate(productId, { rating, numReviews });
}

export async function hasDeliveredPurchase(
  userId: string,
  productId: string
): Promise<boolean> {
  await connectDB();

  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return false;
  }

  const found = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });

  return Boolean(found);
}

export async function getProductReviews(
  productId: string
): Promise<ReviewDTO[]> {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return [];
  }

  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((doc) => {
    const userObj = doc.user as unknown as Record<string, unknown>;
    return {
      _id: String(doc._id),
      product: String(doc.product),
      user: {
        _id: String(userObj?._id ?? ""),
        name: String(userObj?.name ?? "Customer"),
        image: userObj?.image ? String(userObj.image) : undefined,
      },
      rating: doc.rating,
      comment: doc.comment,
      createdAt: new Date(
        String((doc as unknown as Record<string, unknown>).createdAt ?? Date.now())
      ).toISOString(),
      updatedAt: new Date(
        String((doc as unknown as Record<string, unknown>).updatedAt ?? Date.now())
      ).toISOString(),
    };
  });
}

export async function upsertReview(
  userId: string,
  productId: string,
  input: ReviewInput
) {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ReviewServiceError("Invalid product ID", 400);
  }

  const eligible = await hasDeliveredPurchase(userId, productId);
  if (!eligible) {
    throw new ReviewServiceError(
      "Only customers with a delivered order for this product can write a review.",
      403
    );
  }

  await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { $set: { rating: input.rating, comment: input.comment } },
    { upsert: true, returnDocument: "after", runValidators: true }
  );

  await recalculateProductRating(productId);
}

export async function deleteReview(
  reviewId: string,
  actorId: string,
  isAdmin: boolean
): Promise<string> {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ReviewServiceError("Invalid review ID", 400);
  }

  const review = await Review.findById(reviewId).lean();
  if (!review) {
    throw new ReviewServiceError("Review not found", 404);
  }

  if (!isAdmin && String(review.user) !== actorId) {
    throw new ReviewServiceError("You can only delete your own review", 403);
  }

  const productId = String(review.product);
  await Review.findByIdAndDelete(reviewId);
  await recalculateProductRating(productId);

  return productId;
}

export async function getAllReviewsForAdmin() {
  await connectDB();

  const docs = await Review.find()
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((doc) => {
    const userObj = doc.user as unknown as Record<string, unknown>;
    const productObj = doc.product as unknown as Record<string, unknown>;
    return {
      _id: String(doc._id),
      productId: String(productObj?._id ?? doc.product),
      productName: String(productObj?.name ?? "Deleted Product"),
      userName: String(userObj?.name ?? "User"),
      userEmail: String(userObj?.email ?? ""),
      rating: doc.rating,
      comment: doc.comment,
      createdAt: new Date(
        String((doc as unknown as Record<string, unknown>).createdAt ?? Date.now())
      ).toISOString(),
    };
  });
}
