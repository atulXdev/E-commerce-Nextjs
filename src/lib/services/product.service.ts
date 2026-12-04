import "server-only";
import mongoose from "mongoose";
import connectDB from "@/lib/mogodb";
import Product from "@/models/Porduct";
import Order from "@/models/Order";
import type {
  ProductInput,
  ProductQuery,
  ProductUpdateInput,
} from "@/lib/validations/product";
import type { ProductDTO } from "@/types";

function serializeProduct(doc: Record<string, unknown>): ProductDTO {
  return {
    _id: String(doc._id),
    name: String(doc.name ?? ""),
    description: String(doc.description ?? ""),
    price: Number(doc.price ?? 0),
    stock: Number(doc.stock ?? 0),
    category: String(doc.category ?? ""),
    subCategory: String(doc.subCategory ?? ""),
    brand: String(doc.brand ?? ""),
    images: Array.isArray(doc.images) ? doc.images.map(String) : [],
    variants: Array.isArray(doc.variants)
      ? doc.variants.map((v: Record<string, unknown>) => ({
          name: String(v.name ?? ""),
          value: String(v.value ?? ""),
        }))
      : [],
    rating: Number(doc.rating ?? 0),
    numReviews: Number(doc.numReviews ?? 0),
    isActive: Boolean(doc.isActive ?? true),
    createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(String(doc.updatedAt)).toISOString() : undefined,
  };
}

export async function getProducts(params: Partial<ProductQuery> = {}) {
  await connectDB();

  const {
    search,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    page = 1,
    limit = 12,
    sort = "newest",
    includeInactive = false,
  } = params;

  const filter: Record<string, unknown> = {};
  if (!includeInactive) {
    filter.isActive = true;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { brand: { $regex: search, $options: "i" } },
    ];
  }

  if (category) filter.category = category.toLowerCase();
  if (subCategory) filter.subCategory = subCategory.toLowerCase();
  if (brand) filter.brand = brand;

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined) priceFilter.$lte = maxPrice;
    filter.price = priceFilter;
  }

  const sortOptions: Record<string, 1 | -1> =
    sort === "price-asc"
      ? { price: 1 }
      : sort === "price-desc"
        ? { price: -1 }
        : sort === "rating"
          ? { rating: -1, numReviews: -1 }
          : { createdAt: -1 };

  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortOptions).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>)),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getProductById(id: string, includeInactive = false) {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("INVALID_ID");
  }

  const query: Record<string, unknown> = { _id: id };
  if (!includeInactive) {
    query.isActive = true;
  }

  const product = await Product.findOne(query).lean();
  if (!product) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  return serializeProduct(product as unknown as Record<string, unknown>);
}

export async function createProduct(data: ProductInput) {
  await connectDB();

  const created = await Product.create({
    ...data,
    category: data.category.toLowerCase(),
    subCategory: data.subCategory.toLowerCase(),
  });

  return serializeProduct(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateProduct(id: string, data: ProductUpdateInput) {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("INVALID_ID");
  }

  const updatePayload: Record<string, unknown> = { ...data };
  if (data.category) updatePayload.category = data.category.toLowerCase();
  if (data.subCategory) updatePayload.subCategory = data.subCategory.toLowerCase();

  const updated = await Product.findByIdAndUpdate(id, updatePayload, {
    returnDocument: "after",
    runValidators: true,
  }).lean();

  if (!updated) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  return serializeProduct(updated as unknown as Record<string, unknown>);
}

export async function deleteProduct(id: string) {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("INVALID_ID");
  }

  const existing = await Product.findById(id).lean();
  if (!existing) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  const hasOrders = await Order.exists({ "items.product": id });
  if (hasOrders) {
    await Product.findByIdAndUpdate(id, { isActive: false });
    return { softDeleted: true };
  }

  await Product.findByIdAndDelete(id);
  return { softDeleted: false };
}

export async function getCategories() {
  await connectDB();

  const rows = await Product.aggregate<{
    _id: string;
    subCategories: string[];
    count: number;
  }>([
    { $match: { isActive: true } },
    {
      $group: {
        _id: "$category",
        subCategories: { $addToSet: "$subCategory" },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return rows.map((row) => ({
    category: row._id,
    subCategories: row.subCategories.sort(),
    count: row.count,
  }));
}

export async function getBrands(category?: string) {
  await connectDB();

  const filter: Record<string, unknown> = { isActive: true };
  if (category) filter.category = category.toLowerCase();

  const brands = await Product.distinct("brand", filter);
  return brands.sort();
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
) {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return [];
  }

  const docs = await Product.find({
    _id: { $ne: productId },
    category: category.toLowerCase(),
    isActive: true,
  })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>));
}

export async function getAllActiveProductIds(limit = 20) {
  await connectDB();

  const docs = await Product.find({ isActive: true })
    .select("_id")
    .limit(limit)
    .lean();

  return docs.map((d) => String(d._id));
}
