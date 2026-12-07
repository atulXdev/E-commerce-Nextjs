import { Suspense } from "react";
import { connection } from "next/server";
import connectDB from "@/lib/mogodb";
import User from "@/models/User";
import { requireUserOrRedirect } from "@/lib/auth-helpers";
import { ProfileClient } from "@/components/account/ProfileClient";
import type { UserRole } from "@/types";

async function ProfileContent() {
  await connection();
  const sessionUser = await requireUserOrRedirect("/account");
  await connectDB();

  const dbUser = await User.findById(sessionUser.id).lean();
  const createdAt =
    dbUser && "createdAt" in dbUser && dbUser.createdAt
      ? new Date(String(dbUser.createdAt)).toISOString()
      : new Date().toISOString();

  return (
    <ProfileClient
      profile={{
        name: dbUser?.name ?? sessionUser.name,
        email: dbUser?.email ?? sessionUser.email,
        role: (dbUser?.role ?? sessionUser.role) as UserRole,
        createdAt,
      }}
    />
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto h-64 max-w-2xl animate-pulse rounded-xl border border-zinc-200 bg-white" />
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
