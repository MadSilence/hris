"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type PinnedTotalRow = {
  key: string;
  /** "Total EUR", "Total 2026 · MDL". */
  label: string;
  /** "12 people" — quiet, after the label. */
  note?: string;
  /** One cell per column of the table above, in its order; numbers right-aligned by the caller. */
  cells: ReactNode[];
};

/**
 * The grey total pinned under a money table: one line per currency — never one figure over two currencies — laid on
 * the table's own grid, so each sum stands under its column and counts towards its width. The label stays put with the
 * table's first column when it scrolls sideways.
 */
export function PinnedTotal({
  rows,
  gridTemplate,
  footer,
  className,
}: {
  rows: PinnedTotalRow[];
  /** The table's `grid-template-columns`, the label's column first. */
  gridTemplate: string;
  /** "Show all 30 currencies ›", aligned with the word Total. */
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div role="rowgroup" className={cn("shrink-0 rounded-tint bg-subtle py-1.5", className)}>
      {rows.map((row) => (
        <div key={row.key} role="row" data-grid-measure="" className="grid h-9 items-center text-body" style={{ gridTemplateColumns: gridTemplate }}>
          <span role="rowheader" className="sticky left-[calc(var(--edge)-12px)] z-1 flex min-w-0 items-center gap-2 bg-subtle px-3 font-medium text-primary">
            <span className="truncate">{row.label}</span>
            {row.note ? <span className="shrink-0 font-normal text-tertiary">{row.note}</span> : null}
          </span>
          {row.cells.map((cell, i) => (
            <span key={i} role="cell" className="min-w-0 px-3">
              {cell}
            </span>
          ))}
        </div>
      ))}
      {footer ? <div className="px-3 pt-1 pb-0.5">{footer}</div> : null}
    </div>
  );
}
