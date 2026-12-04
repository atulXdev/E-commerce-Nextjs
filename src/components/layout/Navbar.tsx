import { Suspense } from "react";
import { connection } from "next/server";
import connectDB from "@/lib/mogodb";
import User from "@/models/User";
import { getSessionUser } from "@/lib/auth-helpers";
import { NavbarClient } from "./NavbarClient";

async function NavbarWithUser() {
  await connection();
  const sessionUser = await getSessionUser();
  let user = sessionUser;

  if (sessionUser) {
    await connectDB();
    const dbUser = await User.findById(sessionUser.id)
      .select("name image")
      .lean();
    if (dbUser) {
      user = {
        ...sessionUser,
        name: dbUser.name || sessionUser.name,
        image: dbUser.image || sessionUser.image,
      };
    }
  }

  return <NavbarClient user={user} />;
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="h-16 border-b border-zinc-200 bg-white" />
      }
    >
      <NavbarWithUser />
    </Suspense>
  );
}
