export interface SearchScreenProps {
  searchParams: Promise<{ q?: string; sort?: string; category?: string }>;
}
