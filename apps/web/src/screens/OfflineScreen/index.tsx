import { styles } from "./OfflineScreen.styles";

export function OfflineScreen() {
  return (
    <section className={styles.root}>
      <h1 className={styles.title}>You are offline</h1>
      <p className={styles.text}>
        Souqly needs a connection to load products and chat with the AI assistant. Your cart is saved on this
        device.
      </p>
    </section>
  );
}
