"use client";

import { styles } from "./InstallPrompt.styles";
import { useInstallPrompt } from "./useInstallPrompt";

export function InstallPrompt() {
  const { visible, onInstall, onDismiss } = useInstallPrompt();

  if (!visible) return null;

  return (
    <div className={styles.root}>
      <p className={styles.text}>Install Souqly for one-tap shopping and order updates.</p>
      <button className={styles.installButton} onClick={onInstall}>
        Install
      </button>
      <button aria-label="Dismiss" onClick={onDismiss} className={styles.dismissButton}>
        ×
      </button>
    </div>
  );
}
