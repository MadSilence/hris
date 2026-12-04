"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/** A list's Name column is never narrower than this (QA23). */
export const NAME_COLUMN_MIN = 240;

/**
 * The row checkbox column as Desact draws it: its `TableHead` and `TableCell` are `w-10` whenever they hold a checkbox,
 * whatever width the caller asks for. The tables said 32, so the least width was 8 short — Name 232 at 1440 — and the
 * sticky Name sat 8 under the checkbox (walk 2026-12-02).
 */
export const CHECKBOX_COLUMN = 40;

type DataTableProps = Omit<React.ComponentProps<"table">, "ref"> & {
  /** The table has a row checkbox column ({@link CHECKBOX_COLUMN} wide) — it stays put when the table scrolls sideways. */
  checkbox?: boolean;
  /** The widths, in px, of every other column that has one set (its header's `w-…`). */
  fixedWidths?: number[];
  /**
   * How many columns have no width and share the free space, Name included (default 1, Name alone). Each is held at
   * {@link NAME_COLUMN_MIN} at least, so Name is never under 240 whatever else is shown.
   */
  flexibleColumns?: number;
  /** `both`: the list scrolls in this box vertically too (a full-height list); `x`, the default: sideways only. */
  scroll?: "x" | "both";
  /** The surface the table sits on — what a sticky cell paints behind itself when nothing is hovered or selected. */
  surface?: "page" | "card";
  /** The scrolling box, for a sentinel of an endless list. */
  scrollRef?: React.Ref<HTMLDivElement>;
  /** Classes of the scrolling box (the table's own go in `className`). */
  frameClassName?: string;
  /** Inside the scrolling box, after the table — an endless list's sentinel and its "Loading more". */
  after?: React.ReactNode;
};

/**
 * The one frame for a list of records in a table (QA23, RULES-2026-11-30; `technical_documentation/ui/TABLES_AND_LISTS.md`):
 * a fixed-layout table whose **Name column never goes under 240** and is cut with … and a tooltip
 * ({@link TruncatedText}); when the window is too narrow for every column the table **scrolls sideways**, and the
 * **checkbox and Name stay put** — mark their header and cells with {@link stickyColumn}. People, Documents and the
 * profile's documents and trash use it.
 *
 * The cells are Desact's (`TableHeader`, `TableRow`, `TableHead`, `TableCell`); this replaces only Desact's `Table`.
 */
export function DataTable({
  checkbox = false,
  fixedWidths = [],
  flexibleColumns = 1,
  scroll = "x",
  surface = "page",
  scrollRef,
  frameClassName,
  after,
  className,
  style,
  ...props
}: DataTableProps) {
  const frame = React.useRef<HTMLDivElement | null>(null);
  const setFrame = React.useCallback(
    (el: HTMLDivElement | null) => {
      frame.current = el;
      if (typeof scrollRef === "function") scrollRef(el);
      else if (scrollRef) (scrollRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
    },
    [scrollRef],
  );

  // A hairline on the sticky Name's right edge while something is scrolled under it.
  React.useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const update = () => el.toggleAttribute("data-scrolled-x", el.scrollLeft > 0);
    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => el.removeEventListener("scroll", update);
  }, []);

  const checkboxWidth = checkbox ? CHECKBOX_COLUMN : 0;
  const minWidth =
    checkboxWidth + fixedWidths.reduce((sum, w) => sum + w, 0) + Math.max(1, flexibleColumns) * NAME_COLUMN_MIN;

  return (
    <div
      ref={setFrame}
      data-slot="table-container"
      data-surface={surface}
      className={cn("data-table relative w-full", scroll === "both" ? "overflow-auto" : "overflow-x-auto", frameClassName)}
      style={{ "--data-table-check": `${checkboxWidth}px` } as React.CSSProperties}
    >
      <table
        data-slot="table"
        className={cn("group/table w-full table-fixed caption-bottom text-body", className)}
        style={{ minWidth, ...style }}
        {...props}
      />
      {after}
    </div>
  );
}

/**
 * Marks a header or a cell of the column that stays put when the table scrolls sideways: `"check"` the row checkbox,
 * `"name"` the Name column (QA23). Spread it on both the `TableHead` and every `TableCell` of that column.
 */
export const stickyColumn = (column: "check" | "name") => ({ "data-sticky": column }) as const;
