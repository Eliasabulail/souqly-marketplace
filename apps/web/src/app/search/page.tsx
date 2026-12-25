import type { Metadata } from "next";
import { SearchScreen } from "@/screens/SearchScreen";

export const metadata: Metadata = {
  title: "Search the marketplace",
  description: "Search products from every seller on Souqly, with filters for price, rating and delivery.",
};

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; category?: string }>;
}) {
  return <SearchScreen searchParams={searchParams} />;
}
