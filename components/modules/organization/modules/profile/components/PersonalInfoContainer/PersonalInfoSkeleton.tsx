import { Skeleton } from "@/components/desact/skeleton";

/** The section list and the first field cards, in the grid the loaded profile uses, so nothing jumps when it lands. */
export const PersonalInfoSkeleton = () => (
  <div className="grid h-full min-h-0 w-full grid-cols-1 gap-7 bg-page lg:grid-cols-[260px_1fr]" aria-hidden>
    <div className="hidden space-y-2 lg:block">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} className="h-8 w-full rounded-control" />
      ))}
    </div>

    <div className="space-y-6">
      {Array.from({ length: 2 }).map((_, card) => (
        <div key={card} className="space-y-5 rounded-card border border-divider p-6">
          <Skeleton className="h-5 w-40" />
          <div className="grid gap-5 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, field) => (
              <div key={field} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);
