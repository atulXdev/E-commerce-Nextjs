import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  MessageSquare,
  ArrowLeft,
} from "lucide-react";
import { requireAdminOrRedirect } from "@/lib/auth-helpers";

const adminNav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
];

async function AdminGuard({ children }: { children: React.ReactNode }) {
  await connection();
  const admin = await requireAdminOrRedirect("/admin");

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-900 text-slate-100 md:flex">
        <div className="border-b border-slate-800 px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Admin Console
          </p>
          <p className="mt-1 text-lg font-bold text-white">NovaCart</p>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-4">
          {adminNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <p className="truncate text-xs text-slate-400">{admin.email}</p>
          <Link
            href="/"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="flex items-center gap-4 md:hidden">
            <Link href="/admin" className="text-sm font-bold text-slate-900">
              Admin
            </Link>
            <Link href="/admin/orders" className="text-xs text-slate-600">
              Orders
            </Link>
            <Link href="/admin/products" className="text-xs text-slate-600">
              Products
            </Link>
          </div>
          <p className="hidden text-sm font-medium text-slate-600 md:block">
            Store Management &amp; Operations
          </p>
          <Link
            href="/"
            className="text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            View Storefront
          </Link>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-600">
          Loading admin console...
        </div>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
