import { HomeScreen } from "@/screens/HomeScreen";

/** Dynamic shell + 60s fetch data cache: never serves an empty catalog
 *  baked at build time. */
export const dynamic = "force-dynamic";

export default function HomePage() {
  return <HomeScreen />;
}
