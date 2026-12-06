import { Suspense } from "react";
import { getSessionUser } from "@/lib/auth-helpers";
import { CartClient } from "@/components/cart/CartClient";

async function CartWithAuth() {
  const user = await getSessionUser();
  return <CartClient isLoggedIn={Boolean(user)} />;
}

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-zinc-900">Shopping Cart</h1>
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-white" />
        }
      >
        <CartWithAuth />
      </Suspense>
    </div>
  );
}
