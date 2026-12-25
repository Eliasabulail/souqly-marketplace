import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authAdapter } from "@/lib/adapters/auth.adapter";
import { useAuth } from "@/stores/auth";
import { ACCOUNT_TYPES } from "./SignupScreen.constants";
import type { SignupFormState } from "./SignupScreen.types";

export function useSignupScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const setAuth = useAuth((s) => s.setAuth);
  const [form, setForm] = useState<SignupFormState>({
    displayName: "",
    email: "",
    password: "",
    accountType: params.get("type") === "seller" ? "seller" : "buyer",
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

  return {
    form,
    setFormField: <K extends keyof SignupFormState>(key: K, value: SignupFormState[K]) =>
      setForm((f) => ({ ...f, [key]: value })),
    accountTypes: ACCOUNT_TYPES,
    error,
    isPending: signup.isPending,
    submitLabel: signup.isPending
      ? "Creating…"
      : form.accountType === "seller"
        ? "Create seller account"
        : "Create account",
    onSubmit: (e: FormEvent) => {
      e.preventDefault();
      setError(null);
      signup.mutate();
    },
  };
}
