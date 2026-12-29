"use client";

import { Skeleton } from "@/components/desact/skeleton";

/** Four cards where the chart will be, shimmering. */
export function ChartSkeleton({ label }: { label: string }) {
  const card = (
    <div className="flex h-30 w-60 flex-col gap-3 rounded-card border border-divider bg-card p-4">
      <div className="flex items-center gap-2.5">
        <Skeleton className="size-8 rounded-pill" />
        <Skeleton className="h-3.5 w-28" />
      </div>
      <Skeleton className="h-3 w-36" />
      <Skeleton className="h-3 w-24" />
    </div>
  );
  return (
    <div
      role="status"
      aria-label={label}
      className="absolute inset-x-0 top-22 flex flex-col items-center gap-16"
    >
      {card}
      <div className="flex gap-6">
        {card}
        {card}
        {card}
      </div>
    </div>
  );
}
