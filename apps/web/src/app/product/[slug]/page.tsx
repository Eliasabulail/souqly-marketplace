import { ProductScreen } from "@/screens/ProductScreen";

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return <ProductScreen params={params} />;
}
