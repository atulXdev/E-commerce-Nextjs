"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { LogOut, Pencil } from "lucide-react";
import { updateProfileAction } from "@/actions/auth.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import type { ActionResult, UserRole } from "@/types";

interface ProfileProps {
  profile: {
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
  };
}

const initialState: ActionResult = { success: false, message: "" };

export function ProfileClient({ profile }: ProfileProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state.success, router]);

  const initial = (
    profile.name.trim().split(/\s+/)[0]?.[0] ||
    profile.email[0] ||
    "U"
  ).toUpperCase();

  async function handleLogout() {
    useCartStore.getState().clearCart();
    sessionStorage.removeItem("geomart-cart-synced-user");
    await signOut({ callbackUrl: "/" });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-900 text-xl font-bold text-white">
              {initial}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-zinc-900">
                {profile.name}
              </h1>
              <p className="text-sm text-zinc-500">{profile.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setNameInput(profile.name);
              setEditing((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
          >
            <Pencil className="h-4 w-4" />
            {editing ? "Close Edit" : "Edit Profile"}
          </button>
        </div>

        {state.message && (
          <div
            role="alert"
            className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
              state.success
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {state.message}
          </div>
        )}

        {editing ? (
          <form action={formAction} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-sm font-medium text-zinc-800"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                name="name"
                type="text"
                required
                minLength={2}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                aria-describedby={
                  state.fieldErrors?.name ? "profile-name-err" : undefined
                }
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              />
              {state.fieldErrors?.name && (
                <p
                  id="profile-name-err"
                  role="alert"
                  className="mt-1 text-xs text-red-600"
                >
                  {state.fieldErrors.name[0]}
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
              >
                {isPending ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-zinc-500">Full Name</dt>
              <dd className="mt-0.5 font-semibold text-zinc-900">
                {profile.name}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Email Address</dt>
              <dd className="mt-0.5 font-semibold text-zinc-900">
                {profile.email}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Account Role</dt>
              <dd className="mt-0.5 inline-block rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-800">
                {profile.role}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Member Since</dt>
              <dd className="mt-0.5 font-semibold text-zinc-900">
                {new Date(profile.createdAt).toLocaleDateString()}
              </dd>
            </div>
          </dl>
        )}

        <div className="mt-8 border-t border-zinc-200 pt-6">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
