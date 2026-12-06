import { Suspense } from "react";
import { connection } from "next/server";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { CheckoutForm } from "@/components/orders/CheckoutForm";

async function CheckoutContent() {
  await connection();
  const user = await requireUserOrRedirect("/checkout");
  return <CheckoutForm defaultName={user.name} />;
}

export default function CheckoutPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900">Checkout</h1>
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-xl border border-zinc-200 bg-white" />
        }
      >
        <CheckoutContent />
      </Suspense>
    </div>
  );
}
