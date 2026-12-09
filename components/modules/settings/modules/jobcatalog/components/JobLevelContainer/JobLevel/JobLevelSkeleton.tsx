"use client";

import * as React from "react";
import { Skeleton } from "@/components/desact/skeleton";

/** The career-track cards loading: the same auto-fill grid, card border and stack of level rows. */
export const JobLevelSkeleton: React.FC<{ cards?: number }> = ({ cards = 4 }) => (
  <div className="grid gap-6 [grid-template-columns:repeat(auto-fill,minmax(320px,1fr))]">
    {Array.from({ length: cards }).map((_, i) => (
      <div key={i} className="space-y-3 rounded-card border border-divider p-4">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-8 rounded-control" />
        </div>
        {Array.from({ length: 3 }).map((__, j) => (
          <div key={j} className="flex items-center gap-2">
            <Skeleton className="h-3 w-3 rounded-pill" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        ))}
      </div>
    ))}
  </div>
);
