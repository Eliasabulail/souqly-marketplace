import { Listing } from "@/components/Listing";
import { styles } from "./CategoryScreen.styles";
import type { CategoryScreenProps } from "./CategoryScreen.types";
import { getCategoryScreenData } from "./useCategoryScreen";

export async function CategoryScreen({ params }: CategoryScreenProps) {
  const { category, title, initial } = await getCategoryScreenData(params);
  return (
    <div className={styles.root}>
      <h1 className={styles.title}>{title}</h1>
      {category && <p className={styles.description}>{category.description}</p>}
      <div className={styles.listingWrap}>
        <Listing initial={initial} />
      </div>
    </div>
  );
}
