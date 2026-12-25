import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authAdapter } from "@/lib/adapters/auth.adapter";
import { useAuth } from "@/stores/auth";
import { DEMO_ACCOUNTS } from "./LoginScreen.constants";

export function useLoginScreen() {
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

  return {
    email,
    setEmail,
    password,
    setPassword,
    error,
    isPending: login.isPending,
    submitLabel: login.isPending ? "Logging in…" : "Log in",
    demoAccounts: DEMO_ACCOUNTS,
    onSubmit: (e: FormEvent) => {
      e.preventDefault();
      setError(null);
      login.mutate({ email, password });
    },
    onDemoLogin: (demoEmail: string) => login.mutate({ email: demoEmail, password: "demo1234" }),
  };
}
