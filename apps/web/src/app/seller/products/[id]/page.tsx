import { SellerProductEditScreen } from "@/screens/SellerProductEditScreen";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return <SellerProductEditScreen params={params} />;
}
