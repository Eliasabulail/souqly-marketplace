import type { Metadata } from "next";
import { CategoriesScreen } from "@/screens/CategoriesScreen";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse every Souqly seller by category, or let the AI search them all at once.",
};

export default function CategoriesPage() {
  return <CategoriesScreen />;
}
