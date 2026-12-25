"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { inputCls, labelCls } from "@/components/ui";
import { authAdapter } from "@/lib/adapters/auth.adapter";
import { useAuth } from "@/stores/auth";

function SignupInner() {
  const router = useRouter();
  const params = useSearchParams();
  const setAuth = useAuth((s) => s.setAuth);
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    password: "",
    accountType: (params.get("type") === "seller" ? "seller" : "buyer") as "buyer" | "seller",
  });
  const [error, setError] = useState<string | null>(null);

  const signup = useMutation({
    mutationFn: () => authAdapter.signup(form),
    onSuccess: ({ token, user }) => {
      setAuth(token, user);
      router.push(form.accountType === "seller" ? "/sell" : "/");
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Signup failed."),
  });

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <h1 className="text-2xl font-extrabold">Create your account</h1>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {[
            { value: "buyer" as const, label: "🛍️ I want to buy" },
            { value: "seller" as const, label: "🏪 I want to sell" },
          ].map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setForm({ ...form, accountType: t.value })}
              className={`rounded-xl px-3 py-3 text-sm font-semibold ring-1 ${
                form.accountType === t.value
                  ? "bg-brand-50 text-brand-700 ring-2 ring-brand-500"
                  : "ring-neutral-300 hover:bg-neutral-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            signup.mutate();
          }}
        >
          <div>
            <label className={labelCls}>Display name</label>
            <input
              required
              className={inputCls}
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input
              type="email"
              required
              className={inputCls}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Password (6+ characters)</label>
            <input
              type="password"
              required
              minLength={6}
              className={inputCls}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}
          <button
            disabled={signup.isPending}
            className="w-full rounded-xl bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {signup.isPending
              ? "Creating…"
              : form.accountType === "seller"
                ? "Create seller account"
                : "Create account"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-neutral-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-700 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<p className="py-16 text-center text-neutral-500">Loading…</p>}>
      <SignupInner />
    </Suspense>
  );
}
