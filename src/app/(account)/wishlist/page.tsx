import { WishlistClient } from "@/components/cart/WishlistClient";

export default function WishlistPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900">My Wishlist</h1>
      <WishlistClient />
    </div>
  );
}
