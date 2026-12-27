"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { ProcessType } from "@/models/lifecycle";
import { cn } from "@/lib/cn";
import { isAnchorPhase, phasesOf, type Phase } from "./phases";

export type PhaseGridColumn = {
  key: string;
  label: React.ReactNode;
  /** The anchor day's column, tinted top to bottom. */
  anchor?: boolean;
};

export type PhaseGridRow = {
  key: string;
  /** The pinned left cell: who the row is. */
  head: React.ReactNode;
  /** What each column holds for this person, by column key; an empty cell stays empty. */
  cells: Partial<Record<string, React.ReactNode>>;
};

/** Literal class names, so the stylesheet carries them: a people column of 200 and phases at least 232 wide. */
const TRACKS: Record<number, string> = {
  1: "grid-cols-[200px_repeat(1,minmax(232px,1fr))]",
  2: "grid-cols-[200px_repeat(2,minmax(232px,1fr))]",
  3: "grid-cols-[200px_repeat(3,minmax(232px,1fr))]",
  4: "grid-cols-[200px_repeat(4,minmax(232px,1fr))]",
  5: "grid-cols-[200px_repeat(5,minmax(232px,1fr))]",
};

/** The phases of a process type as columns, in the catalogue's words. */
export const usePhaseColumns = (type: ProcessType): PhaseGridColumn[] => {
  const t = useTranslations("lifecycle");
  return phasesOf(type).map((phase: Phase) => ({ key: phase, label: t(`phases.${phase}`), anchor: isAnchorPhase(phase) }));
};

/**
 * Rows of people by columns of phases — the template editor's grid and a process's board. The people column stays
 * pinned while the phases scroll sideways; a narrow page (the AI panel open) scrolls rather than squeezes. A cell
 * grows with what it holds: nothing folds.
 */
export function PhaseGrid({
  columns,
  rows,
  tone = "ONBOARDING",
  ariaLabel,
  className,
  cellProps,
}: {
  columns: PhaseGridColumn[];
  rows: PhaseGridRow[];
  /** Which anchor colour: Day 1 green, the last day amber; the template editor marks it in a tinted cell per row. */
  tone?: ProcessType | "ACCENT";
  ariaLabel?: string;
  className?: string;
  /** Extra attributes of one cell — what makes it a drop target or shows its hover action. */
  cellProps?: (rowKey: string, columnKey: string) => React.HTMLAttributes<HTMLDivElement>;
}) {
  const [scrolled, setScrolled] = React.useState(false);
  const anchorPerRow = tone === "ACCENT";
  const anchorCell = tone === "OFFBOARDING" ? "bg-phase-last-day-bg" : anchorPerRow ? "" : "bg-phase-day-one-bg";
  const anchorHead = tone === "OFFBOARDING"
    ? "text-phase-last-day-text"
    : tone === "ACCENT" ? "border-b-2 border-b-accent text-accent-text" : "text-phase-day-one-text";
  const tracks = TRACKS[Math.min(Math.max(columns.length, 1), 5)];
  // The pinned column casts its edge only once something has scrolled under it.
  const pinned = cn("sticky left-0 z-[1] bg-page", scrolled && "shadow-raised [clip-path:inset(0_-16px_0_0)]");

  return (
    <div
      className={cn("overflow-x-auto", className)}
      onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}
      data-test="phase-grid"
    >
      <div role="table" aria-label={ariaLabel} className={cn("grid", tracks)}>
        <div role="row" className="contents">
          <div role="columnheader" className={cn(pinned, "border-t border-divider")} />
          {columns.map((column) => (
            <div
              key={column.key}
              role="columnheader"
              className={cn(
                "border-t border-divider px-2.5 py-3 text-label font-semibold",
                column.anchor ? cn(anchorCell, anchorHead) : "text-secondary",
              )}
            >
              {column.label}
            </div>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.key} role="row" className="contents">
            <div role="rowheader" className={cn(pinned, "flex min-w-0 gap-2.5 border-t border-divider py-3.5 pr-3")}>
              {row.head}
            </div>
            {columns.map((column) => {
              const extra = cellProps?.(row.key, column.key);
              return (
                <div
                  key={column.key}
                  role="cell"
                  {...extra}
                  className={cn(
                    "flex min-w-0 flex-col gap-2 border-t border-divider",
                    column.anchor && anchorPerRow ? "p-1" : "p-2.5",
                    column.anchor && anchorCell,
                    extra?.className,
                  )}
                >
                  {column.anchor && anchorPerRow ? (
                    <div className="flex flex-1 flex-col gap-2 rounded-card bg-phase-day-one-draft p-1.5">{row.cells[column.key]}</div>
                  ) : (
                    row.cells[column.key]
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
