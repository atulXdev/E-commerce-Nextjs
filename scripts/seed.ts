import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User";
import Product from "../src/models/Porduct";
import Order from "../src/models/Order";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

const seedProducts = [
  {
    name: "iPhone 13 Pro",
    description:
      "Apple iPhone 13 Pro with 6.1-inch Super Retina XDR ProMotion display, A15 Bionic chip, and pro triple-camera system.",
    price: 1099.99,
    stock: 25,
    category: "electronics",
    subCategory: "mobile",
    brand: "Apple",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/2.webp",
    ],
    variants: [
      { name: "Storage", value: "128GB - Sierra Blue" },
      { name: "Storage", value: "256GB - Graphite" },
    ],
    rating: 4.8,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "iPhone 6",
    description:
      "Classic slim aluminum smartphone featuring a 4.7-inch Retina HD display and reliable everyday performance.",
    price: 299.99,
    stock: 40,
    category: "electronics",
    subCategory: "mobile",
    brand: "Apple",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-6/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-6/2.webp",
    ],
    variants: [
      { name: "Storage", value: "64GB - Space Gray" },
      { name: "Storage", value: "128GB - Silver" },
    ],
    rating: 4.3,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Apple MacBook Pro 14 Inch Space Grey",
    description:
      "14-inch Liquid Retina XDR MacBook Pro built for creators and developers with long battery life and studio-quality mics.",
    price: 1999.99,
    stock: 14,
    category: "electronics",
    subCategory: "laptops",
    brand: "Apple",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/2.webp",
    ],
    variants: [
      { name: "Config", value: "16GB / 512GB SSD" },
      { name: "Config", value: "32GB / 1TB SSD" },
    ],
    rating: 4.9,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Asus Zenbook Pro Dual Screen Laptop",
    description:
      "Creator laptop featuring dual OLED touchscreens, dedicated graphics, and a precision aluminum chassis.",
    price: 1799.99,
    stock: 12,
    category: "electronics",
    subCategory: "laptops",
    brand: "Asus",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/2.webp",
    ],
    variants: [
      { name: "Config", value: "16GB / 1TB SSD" },
      { name: "Config", value: "32GB / 1TB SSD" },
    ],
    rating: 4.7,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Huawei Matebook X Pro",
    description:
      "Ultralight 3K FullView touchscreen ultrabook crafted for effortless portability and crisp productivity.",
    price: 1399.99,
    stock: 18,
    category: "electronics",
    subCategory: "laptops",
    brand: "Huawei",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/2.webp",
    ],
    variants: [{ name: "Color", value: "Space Gray" }],
    rating: 4.6,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Apple AirPods Max Silver",
    description:
      "Over-ear wireless headphones with active noise cancellation, spatial audio, and breathable knit-mesh canopy.",
    price: 549.99,
    stock: 20,
    category: "electronics",
    subCategory: "audio",
    brand: "Apple",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp",
    ],
    variants: [
      { name: "Color", value: "Silver" },
      { name: "Color", value: "Space Gray" },
    ],
    rating: 4.7,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Apple Airpods",
    description:
      "True wireless earbuds with effortless pairing, rich AAC audio, and compact pocket charging case.",
    price: 129.99,
    stock: 45,
    category: "electronics",
    subCategory: "audio",
    brand: "Apple",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp",
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/2.webp",
    ],
    variants: [{ name: "Edition", value: "Standard Charging Case" }],
    rating: 4.5,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Amazon Echo Plus",
    description:
      "Smart speaker with built-in Zigbee smart home hub and room-filling 360-degree Dolby audio.",
    price: 99.99,
    stock: 4,
    category: "electronics",
    subCategory: "audio",
    brand: "Amazon",
    images: [
      "https://cdn.dummyjson.com/product-images/mobile-accessories/amazon-echo-plus/1.webp",
      "https://cdn.dummyjson.com/product-images/mobile-accessories/amazon-echo-plus/2.webp",
    ],
    variants: [
      { name: "Color", value: "Charcoal" },
      { name: "Color", value: "Heather Gray" },
    ],
    rating: 4.4,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Blue & Black Check Shirt",
    description:
      "Soft brushed cotton button-down check shirt tailored for smart-casual everyday wear.",
    price: 29.99,
    stock: 50,
    category: "fashion",
    subCategory: "mens",
    brand: "Fashion Trends",
    images: [
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/2.webp",
    ],
    variants: [
      { name: "Size", value: "M" },
      { name: "Size", value: "L" },
      { name: "Size", value: "XL" },
    ],
    rating: 4.3,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Man Plaid Shirt",
    description:
      "Classic woven plaid long-sleeve shirt with chest pocket and comfortable regular fit.",
    price: 34.99,
    stock: 36,
    category: "fashion",
    subCategory: "mens",
    brand: "Classic Wear",
    images: [
      "https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/1.webp",
      "https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/2.webp",
    ],
    variants: [
      { name: "Size", value: "M" },
      { name: "Size", value: "L" },
    ],
    rating: 4.4,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Black Women's Gown",
    description:
      "Elegant floor-length black evening gown with a tailored bodice and flowing silhouette.",
    price: 129.99,
    stock: 22,
    category: "fashion",
    subCategory: "womens",
    brand: "AtelierAura",
    images: [
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/2.webp",
    ],
    variants: [
      { name: "Size", value: "S" },
      { name: "Size", value: "M" },
      { name: "Size", value: "L" },
    ],
    rating: 4.7,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Corset With Black Skirt",
    description:
      "Structured corset top paired with a flared black midi skirt for modern evening styling.",
    price: 79.99,
    stock: 3,
    category: "fashion",
    subCategory: "womens",
    brand: "AtelierAura",
    images: [
      "https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/1.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/2.webp",
    ],
    variants: [
      { name: "Size", value: "S" },
      { name: "Size", value: "M" },
    ],
    rating: 4.6,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Annibale Colombo Sofa",
    description:
      "Handcrafted luxury living room sofa upholstered in soft woven fabric with solid wood frame.",
    price: 2499.99,
    stock: 8,
    category: "home",
    subCategory: "furniture",
    brand: "Annibale Colombo",
    images: [
      "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp",
      "https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/2.webp",
    ],
    variants: [{ name: "Finish", value: "Warm Beige" }],
    rating: 4.8,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Bedside Table African Cherry",
    description:
      "Solid African cherry wood nightstand with smooth-gliding drawer and minimalist brass pull.",
    price: 299.99,
    stock: 15,
    category: "home",
    subCategory: "furniture",
    brand: "Furniture Co.",
    images: [
      "https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp",
      "https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/2.webp",
    ],
    variants: [{ name: "Wood", value: "African Cherry" }],
    rating: 4.6,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "House Showpiece Plant",
    description:
      "Lifelike decorative potted indoor plant in a textured ceramic planter to brighten shelves and desks.",
    price: 39.99,
    stock: 30,
    category: "home",
    subCategory: "decor",
    brand: "HearthCraft",
    images: [
      "https://cdn.dummyjson.com/product-images/home-decoration/house-showpiece-plant/1.webp",
      "https://cdn.dummyjson.com/product-images/home-decoration/house-showpiece-plant/2.webp",
    ],
    variants: [{ name: "Pot", value: "Matte White Ceramic" }],
    rating: 4.5,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Brown Leather Belt Watch",
    description:
      "Classic analog wristwatch featuring a genuine brown leather strap, clean dial, and stainless steel case.",
    price: 89.99,
    stock: 26,
    category: "accessories",
    subCategory: "watches",
    brand: "Fashion Timepieces",
    images: [
      "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/1.webp",
      "https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/2.webp",
    ],
    variants: [{ name: "Strap", value: "Brown Leather" }],
    rating: 4.5,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Heshe Women's Leather Bag",
    description:
      "Supple full-grain leather shoulder handbag with organized interior compartments and gold-tone hardware.",
    price: 129.99,
    stock: 19,
    category: "accessories",
    subCategory: "bags",
    brand: "Heshe",
    images: [
      "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/1.webp",
      "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/2.webp",
    ],
    variants: [
      { name: "Color", value: "Cognac Brown" },
      { name: "Color", value: "Classic Black" },
    ],
    rating: 4.7,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Blue Women's Handbag",
    description:
      "Structured everyday tote handbag in deep cobalt blue with detachable crossbody strap.",
    price: 49.99,
    stock: 28,
    category: "accessories",
    subCategory: "bags",
    brand: "Fashionista",
    images: [
      "https://cdn.dummyjson.com/product-images/womens-bags/blue-women's-handbag/1.webp",
      "https://cdn.dummyjson.com/product-images/womens-bags/blue-women's-handbag/2.webp",
    ],
    variants: [{ name: "Color", value: "Cobalt Blue" }],
    rating: 4.4,
    numReviews: 0,
    isActive: true,
  },
];

async function seed() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in .env.local");
  }

  await mongoose.connect(uri);

  const adminPasswordHash = await bcrypt.hash("Admin@12345", 10);
  await User.findOneAndUpdate(
    { email: "admin@geomart.com" },
    {
      $setOnInsert: {
        name: "Store Admin",
        email: "admin@geomart.com",
        password: adminPasswordHash,
        role: "ADMIN",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  const userPasswordHash = await bcrypt.hash("User@12345", 10);
  await User.findOneAndUpdate(
    { email: "user@geomart.com" },
    {
      $setOnInsert: {
        name: "Demo Customer",
        email: "user@geomart.com",
        password: userPasswordHash,
        role: "USER",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  // Clean up old placeholder products that have no orders
  const placeholderProducts = await Product.find({
    images: { $elemMatch: { $regex: "picsum\\.photos" } },
  })
    .select("_id")
    .lean();

  for (const oldProd of placeholderProducts) {
    const hasOrders = await Order.exists({ "items.product": oldProd._id });
    if (!hasOrders) {
      await Product.findByIdAndDelete(oldProd._id);
    }
  }

  let inserted = 0;
  for (const item of seedProducts) {
    const existing = await Product.findOne({ name: item.name }).lean();
    if (!existing) {
      await Product.create(item);
      inserted += 1;
    }
  }

  console.log(`Seed complete. Inserted ${inserted} real e-commerce products.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
