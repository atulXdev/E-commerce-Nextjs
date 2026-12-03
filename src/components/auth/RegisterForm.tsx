"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerAction } from "@/actions/auth.actions";
import type { ActionResult } from "@/types";

const initialState: ActionResult = {
  success: false,
  message: "",
};

export function RegisterForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialState
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-zinc-900">Create an account</h1>
      <p className="mt-1 text-sm text-zinc-600">
        Sign up to track orders, save your cart, and write verified reviews.
      </p>

      {state.message && (
        <div
          role="alert"
          className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
            state.success
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.message}{" "}
          {state.success && (
            <Link
              href={`/login${callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
              className="font-semibold underline"
            >
              Sign in now
            </Link>
          )}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="block text-sm font-medium text-zinc-800"
          >
            Full name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-describedby={
              state.fieldErrors?.name ? "register-name-error" : undefined
            }
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
            placeholder="Jane Doe"
          />
          {state.fieldErrors?.name && (
            <p
              id="register-name-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {state.fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-zinc-800"
          >
            Email address
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={
              state.fieldErrors?.email ? "register-email-error" : undefined
            }
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
            placeholder="you@example.com"
          />
          {state.fieldErrors?.email && (
            <p
              id="register-email-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-sm font-medium text-zinc-800"
          >
            Password
          </label>
          <input
            id="register-password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            aria-describedby={
              state.fieldErrors?.password
                ? "register-password-error"
                : undefined
            }
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
            placeholder="At least 6 characters"
          />
          {state.fieldErrors?.password && (
            <p
              id="register-password-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-600">
        Already have an account?{" "}
        <Link
          href={`/login${callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
          className="font-semibold text-zinc-900 underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
