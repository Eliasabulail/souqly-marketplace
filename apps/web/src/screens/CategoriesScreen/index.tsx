import Link from "next/link";
import { styles } from "./CategoriesScreen.styles";
import { getCategoriesScreenData } from "./useCategoriesScreen";

/** Category index — the mobile bottom-nav "Categories" destination. */
export async function CategoriesScreen() {
  const { categories, isEmpty } = await getCategoriesScreenData();
  return (
    <div className={styles.root}>
      <h1 className={styles.title}>🗂️ Categories</h1>
      <p className={styles.subtitle}>
        Browse every seller by category — or let the AI search them all at once.
      </p>

      <Link href="/search?sort=discount" className={styles.flashDealsLink}>
        <span>⚡ Flash Deals</span>
        <span aria-hidden>→</span>
      </Link>
      <Link href="/chat" className={styles.askAiLink}>
        <span>✨ Ask the AI instead</span>
        <span aria-hidden>→</span>
      </Link>

      <div className={styles.grid}>
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className={styles.categoryCard}>
            <span className={styles.categoryEmoji}>{c.emoji}</span>
            <span className={styles.categoryName}>{c.name}</span>
            <span className={styles.categoryDescription}>{c.description}</span>
          </Link>
        ))}
      </div>
      {isEmpty && (
        <p className={styles.emptyText}>Categories unavailable — is the API running on port 3001?</p>
      )}
    </div>
  );
}
