import { Suspense } from "react";
import { connection } from "next/server";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

async function AccountGuard({ children }: { children: React.ReactNode }) {
  await connection();
  await requireUserOrRedirect("/orders");

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {children}
    </div>
  );
}

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-7xl px-4 py-10 text-sm text-zinc-500">
              Loading account...
            </div>
          }
        >
          <AccountGuard>{children}</AccountGuard>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
