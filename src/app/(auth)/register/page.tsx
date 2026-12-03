import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";

async function RegisterContent({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const safeCallback =
    callbackUrl && callbackUrl.startsWith("/") ? callbackUrl : "/";

  return <RegisterForm callbackUrl={safeCallback} />;
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-md animate-pulse rounded-xl bg-zinc-100" />
        }
      >
        <RegisterContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
