import { ShopScreen } from "@/screens/ShopScreen";
import { getShopMetadata } from "@/screens/ShopScreen/useShopScreen";

export const dynamic = "force-dynamic";

export const generateMetadata = getShopMetadata;

export default function ShopPage({ params }: { params: Promise<{ slug: string }> }) {
  return <ShopScreen params={params} />;
}
