import { CategoryScreen } from "@/screens/CategoryScreen";
import { getCategoryMetadata } from "@/screens/CategoryScreen/useCategoryScreen";

export const dynamic = "force-dynamic";

export const generateMetadata = getCategoryMetadata;

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  return <CategoryScreen params={params} />;
}
