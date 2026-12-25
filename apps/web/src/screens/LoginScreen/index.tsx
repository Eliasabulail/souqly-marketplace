"use client";

import Link from "next/link";
import { formInput, formLabel } from "@/components/shared/form.styles";
import { styles } from "./LoginScreen.styles";
import { useLoginScreen } from "./useLoginScreen";

export function LoginScreen() {
  const {
    email,
    setEmail,
    password,
    setPassword,
    error,
    isPending,
    submitLabel,
    demoAccounts,
    onSubmit,
    onDemoLogin,
  } = useLoginScreen();

  return (
    <div className={styles.root}>
      <div className={styles.card}>
        <h1 className={styles.title}>Log in to Souqly</h1>
        <p className={styles.subtitle}>Buyers, sellers and platform admin — one account.</p>
        <form className={styles.form} onSubmit={onSubmit}>
          <div>
            <label className={formLabel}>Email</label>
            <input
              type="email"
              required
              className={formInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className={formLabel}>Password</label>
            <input
              type="password"
              required
              className={formInput}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className={styles.errorText}>{error}</p>}
          <button disabled={isPending} className={styles.submitButton}>
            {submitLabel}
          </button>
        </form>
        <p className={styles.switchText}>
          New here?{" "}
          <Link href="/signup" className={styles.switchLink}>
            Create an account
          </Link>
        </p>
        <div className={styles.demoSection}>
          <p className={styles.demoTitle}>🧪 Demo accounts (password demo1234)</p>
          <div className={styles.demoGrid}>
            {demoAccounts.map((a) => (
              <button key={a.email} onClick={() => onDemoLogin(a.email)} className={styles.demoButton}>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
