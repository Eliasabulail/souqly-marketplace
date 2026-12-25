"use client";

import Link from "next/link";
import { Suspense } from "react";
import { formInput, formLabel } from "@/components/shared/form.styles";
import { styles } from "./SignupScreen.styles";
import { useSignupScreen } from "./useSignupScreen";

function SignupScreenContent() {
  const { form, setFormField, accountTypes, error, isPending, submitLabel, onSubmit } = useSignupScreen();

  return (
    <div className={styles.root}>
      <div className={styles.card}>
        <h1 className={styles.title}>Create your account</h1>
        <div className={styles.accountTypes}>
          {accountTypes.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setFormField("accountType", t.value)}
              className={`${styles.accountTypeButton} ${
                form.accountType === t.value ? styles.accountTypeSelected : styles.accountTypeUnselected
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <form className={styles.form} onSubmit={onSubmit}>
          <div>
            <label className={formLabel}>Display name</label>
            <input
              required
              className={formInput}
              value={form.displayName}
              onChange={(e) => setFormField("displayName", e.target.value)}
            />
          </div>
          <div>
            <label className={formLabel}>Email</label>
            <input
              type="email"
              required
              className={formInput}
              value={form.email}
              onChange={(e) => setFormField("email", e.target.value)}
            />
          </div>
          <div>
            <label className={formLabel}>Password (6+ characters)</label>
            <input
              type="password"
              required
              minLength={6}
              className={formInput}
              value={form.password}
              onChange={(e) => setFormField("password", e.target.value)}
            />
          </div>
          {error && <p className={styles.errorText}>{error}</p>}
          <button disabled={isPending} className={styles.submitButton}>
            {submitLabel}
          </button>
        </form>
        <p className={styles.switchText}>
          Already have an account?{" "}
          <Link href="/login" className={styles.switchLink}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export function SignupScreen() {
  return (
    <Suspense fallback={<p className={styles.loadingText}>Loading…</p>}>
      <SignupScreenContent />
    </Suspense>
  );
}
