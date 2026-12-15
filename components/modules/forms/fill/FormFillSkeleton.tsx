import { Skeleton } from "@/components/desact/skeleton";

/** The form's column while it loads, shaped like the header card and two questions so nothing jumps. */
export function FormFillSkeleton() {
  return (
    <div className="min-h-full bg-subtle px-4 py-6 sm:px-6 sm:py-8" aria-busy>
      <div className="mx-auto flex w-full max-w-190 flex-col gap-3">
        <div className="overflow-hidden rounded-card border border-divider bg-card">
          <Skeleton className="h-30 rounded-none" />
          <div className="flex flex-col gap-3 px-4 pt-4 pb-6 sm:px-7">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-5 w-3/4" />
          </div>
        </div>
        {[0, 1].map((i) => (
          <div key={i} className="flex flex-col gap-3 rounded-card border border-divider bg-card px-4 pt-6 pb-5 sm:px-6">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
