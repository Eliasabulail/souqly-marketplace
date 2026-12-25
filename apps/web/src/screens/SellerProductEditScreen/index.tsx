"use client";

import { ProductForm } from "@/components/ProductForm";
import { styles } from "./SellerProductEditScreen.styles";
import type { SellerProductEditScreenProps } from "./SellerProductEditScreen.types";
import { useSellerProductEditScreen } from "./useSellerProductEditScreen";

export function SellerProductEditScreen({ params }: SellerProductEditScreenProps) {
  const { isLoading, existing } = useSellerProductEditScreen(params);
  if (isLoading) return <p className={styles.loadingText}>Loading product…</p>;
  if (!existing) return <p className={styles.loadingText}>Product not found in your shop.</p>;
  return (
    <div>
      <h2 className={styles.title}>Edit product</h2>
      <ProductForm existing={existing} />
    </div>
  );
}
