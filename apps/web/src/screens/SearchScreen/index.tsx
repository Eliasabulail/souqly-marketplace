import { Listing } from "@/components/Listing";
import { styles } from "./SearchScreen.styles";
import type { SearchScreenProps } from "./SearchScreen.types";
import { getSearchScreenData } from "./useSearchScreen";

export async function SearchScreen({ searchParams }: SearchScreenProps) {
  const { title, initial } = await getSearchScreenData(searchParams);
  return (
    <div className={styles.root}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.subtitle}>Searching every seller. Semantic AI search ready — try natural words.</p>
      <div className={styles.listingWrap}>
        <Listing initial={initial} />
      </div>
    </div>
  );
}
