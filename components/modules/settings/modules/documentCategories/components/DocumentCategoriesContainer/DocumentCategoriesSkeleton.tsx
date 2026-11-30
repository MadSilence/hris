"use client";

import * as React from "react";
import { Skeleton } from "@/components/desact/skeleton";

/**
 * The shape of the category rows, not a spinner.
 *
 * The real row's frameless shape (X9): 56 high with a hairline under it, the name in its 220 column, the rules on
 * the same line, ⋯ at the end — so nothing moves when the data lands. Rule:
 * `technical_documentation/ui/TABLES_AND_LISTS.md` § 2.
 */
export const DocumentCategoriesSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex h-14 items-center gap-4 border-b border-divider px-2">
        <div className="w-[220px] shrink-0">
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="min-w-0 flex-1">
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-8 w-8 rounded-control" />
      </div>
    ))}
  </div>
);
