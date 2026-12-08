# NovaCart

A modern full-stack e-commerce storefront and admin operations platform built with **Next.js 16 (App Router)**, **TypeScript**, **MongoDB**, and **Auth.js v5**, designed around Cash on Delivery (COD) fulfillment.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, React 19) |
| Language | TypeScript |
| Styling & Icons | Tailwind CSS v4, Lucide React |
| Database & ODM | MongoDB Atlas + Mongoose |
| Authentication | Auth.js v5 (`next-auth@beta`) — Credentials & Google OAuth (JWT) |
| Client State | Zustand (`persist` middleware) |
| Forms & Validation | React Hook Form + Zod |

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file from `.env.example`:
```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `AUTH_SECRET` | Session signing secret (`npx auth secret`) |
| `AUTH_GOOGLE_ID` | Google OAuth Client ID *(optional)* |
| `AUTH_GOOGLE_SECRET` | Google OAuth Client Secret *(optional)* |
| `NEXT_PUBLIC_APP_URL` | Base URL (`http://localhost:3000` locally) |

### 3. Seed Sample Data & Run Locally
```bash
npm run seed
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Demo Credentials

Seeded automatically via `npm run seed`:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@geomart.com` | `Admin@12345` |
| Customer | `user@geomart.com` | `User@12345` |

---

## Key Capabilities

### Customer Storefront
- **Catalog & Discovery**: Curated home page, server-side paginated product catalog, search, sorting, multi-facet filtering (category, subcategory, brand, price), and nested category routes (`/categories/[...slug]`).
- **Product Pages**: Multi-image gallery, variant & quantity selectors, live stock indicators, wishlist toggle, and verified-buyer reviews.
- **Cart & Checkout**: Persistent guest cart (`localStorage`) that automatically merges with the database cart on login, followed by Cash on Delivery checkout (`/checkout`) with server-side price/stock validation.
- **Order Management**: Order history tabs (`/orders`), step-by-step status timeline (`/orders/[id]`), self-service cancellation (`PENDING` / `CONFIRMED`), and 7-day return requests (`DELIVERED`).

### Admin Console (`/admin`)
- **Analytics Dashboard**: Real-time order metrics, low-stock alerts (`stock <= 5`), recent orders, and revenue ledger summaries (Today, Yesterday, This Week, Last Week, This Month, Total Net).
- **Order Fulfillment**: Status filtering, allowed-transition enforcement (`src/lib/order-status.ts`), mandatory reason prompts for rejections/cancellations/returns, automatic inventory restoration, and immutable `RevenueEntry` ledger writes.
- **Catalog & Moderation**: Product CRUD forms with Zod validation, soft-delete protection for ordered items, user directory, and review moderation.

---

## Order Lifecycle

```text
PENDING ──▶ CONFIRMED ──▶ SHIPPED ──▶ DELIVERED (+SALE)
   │            │                         │
   ▼            ▼                         ▼
CANCELLED / REJECTED              RETURN_REQUESTED ──▶ RETURNED (-REFUND) / RETURN_REJECTED
```

- Revenue is recorded only upon **`DELIVERED`** (`SALE`) and **`RETURNED`** (`REFUND`) since all orders are Cash on Delivery.
- Cancellations, rejections, and approved returns automatically restore product stock.

---

## Deploying to Vercel

1. Push the repository and import the project in **Vercel**.
2. Set the **Root Directory** to `next-ecommerce`.
3. Add `MONGODB_URI`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL` (and Google OAuth keys if enabled) under **Environment Variables**.
4. Ensure your MongoDB Atlas **Network Access** permits connections from Vercel (`0.0.0.0/0`).
