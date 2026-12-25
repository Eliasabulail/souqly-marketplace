import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { styles } from "./RequireLogin.styles";
import { useRequireLogin } from "./useRequireLogin";

export function RequireLogin({ what }: { what: string }) {
  const { title } = useRequireLogin(what);
  return (
    <EmptyState emoji="🔐" title={title}>
      <p>Use a demo account from the README (password demo1234) or create your own.</p>
      <div className={styles.actions}>
        <Link href="/login" className={styles.loginLink}>
          Log in
        </Link>
        <Link href="/signup" className={styles.signupLink}>
          Sign up
        </Link>
      </div>
    </EmptyState>
  );
}
