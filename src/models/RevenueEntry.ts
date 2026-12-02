import mongoose, { Schema, Model } from "mongoose";

export interface IRevenueEntry {
  order: mongoose.Types.ObjectId;
  type: "SALE" | "REFUND";
  amount: number;
  createdAt?: Date;
}

const revenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

revenueEntrySchema.index({ createdAt: 1 });

const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntry>("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;