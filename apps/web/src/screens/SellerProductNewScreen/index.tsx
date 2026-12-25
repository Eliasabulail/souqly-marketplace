"use client";

import { ProductForm } from "@/components/ProductForm";
import { styles } from "./SellerProductNewScreen.styles";

export function SellerProductNewScreen() {
  return (
    <div>
      <h2 className={styles.title}>Add a product</h2>
      <ProductForm />
    </div>
  );
}
