import type { ReactNode } from "react";
import { styles } from "./PageMain.styles";

export function PageMain({ children }: { children: ReactNode }) {
  return <main className={styles.root}>{children}</main>;
}
