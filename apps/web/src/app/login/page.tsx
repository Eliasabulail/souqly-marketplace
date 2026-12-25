"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { inputCls, labelCls } from "@/components/ui";
import { authAdapter } from "@/lib/adapters/auth.adapter";
import { useAuth } from "@/stores/auth";

const DEMO_ACCOUNTS = [
  { label: "🛍️ Buyer", email: "buyer@demo.souqly.app" },
  { label: "🏪 Seller (Giftora)", email: "seller@demo.souqly.app" },
  { label: "🏪 Seller (HomeNest)", email: "seller2@demo.souqly.app" },
  { label: "👑 Platform admin", email: "admin@demo.souqly.app" },
];

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuth((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const login = useMutation({
    mutationFn: (creds: { email: string; password: string }) => authAdapter.login(creds),
    onSuccess: ({ token, user }) => {
      setAuth(token, user);
      router.push(
        user.roles.includes("admin")
          ? "/platform"
          : user.roles.includes("seller")
            ? "/seller"
            : "/account/orders",
      );
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Login failed."),
  });

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <h1 className="text-2xl font-extrabold">Log in to Souqly</h1>
        <p className="mt-1 text-sm text-neutral-500">Buyers, sellers and platform admin — one account.</p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            login.mutate({ email, password });
          }}
        >
          <div>
            <label className={labelCls}>Email</label>
            <input
              type="email"
              required
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Password</label>
            <input
              type="password"
              required
              className={inputCls}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}
          <button
            disabled={login.isPending}
            className="w-full rounded-xl bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {login.isPending ? "Logging in…" : "Log in"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-neutral-500">
          New here?{" "}
          <Link href="/signup" className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </p>
        <div className="mt-6 border-t pt-4">
          <p className="mb-2 text-sm font-bold">🧪 Demo accounts (password demo1234)</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                onClick={() => login.mutate({ email: a.email, password: "demo1234" })}
                className="rounded-xl px-3 py-2.5 text-sm font-medium ring-1 ring-neutral-300 hover:bg-brand-50"
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
