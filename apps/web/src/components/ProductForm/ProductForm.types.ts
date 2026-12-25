export interface ProductFormState {
  title: string;
  description: string;
  categorySlug: string;
  priceUsd: string;
  compareAtUsd: string;
  stock: number;
  emoji: string;
  gradient: string;
  isDigital: boolean;
  deliveryDays: number;
  freeShipping: boolean;
  shippingUsd: string;
  tags: string;
  personalize: boolean;
}
