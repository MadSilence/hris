import { Skeleton } from "@/components/desact/skeleton";

/** The page's header and its section rows, the shape the loaded list takes. */
export const AttributeGroupsSkeleton = () => (
  <div className="space-y-6" aria-hidden>
    <div className="space-y-2">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-96 max-w-full" />
    </div>
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, index) => (
        <Skeleton key={index} className="h-11 w-full rounded-control" />
      ))}
    </div>
  </div>
);
