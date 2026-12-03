import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSessionUser } from "@/lib/auth-helpers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

async function GuestGuard({ children }: { children: React.ReactNode }) {
  await connection();
  const user = await getSessionUser();
  if (user) {
    redirect("/");
  }
  return <>{children}</>;
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center text-sm text-zinc-500">
              Loading...
            </div>
          }
        >
          <GuestGuard>{children}</GuestGuard>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
