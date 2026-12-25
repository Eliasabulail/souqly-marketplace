export interface ProductScreenProps {
  params: Promise<{ slug: string }>;
}

export interface ReviewFormState {
  rating: number;
  title: string;
  body: string;
}
