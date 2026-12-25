export const styles = {
  grid: "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-6",
  card: "overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5",
  imageSkeleton: "skeleton aspect-square sm:aspect-[4/3]",
  body: "space-y-2 p-3",
  titleSkeleton: "skeleton h-3.5 rounded",
  subtitleSkeleton: "skeleton h-3.5 w-2/3 rounded",
  priceSkeleton: "skeleton h-5 w-1/2 rounded",
  buttonSkeleton: "skeleton h-10 rounded-xl",
} as const;
