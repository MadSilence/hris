"use client";

import * as React from "react";
import { ListMotion } from "@/components/ui/ListMotion";
import { cn } from "@/lib/cn";

/** A list's Name column is never narrower than this. */
export const NAME_COLUMN_MIN = 240;

/**
 * The row checkbox column as Desact draws it: `w-10` whenever it holds a checkbox, whatever width the caller asks for.
 * Counting less leaves the sticky Name under the checkbox.
 */
export const CHECKBOX_COLUMN = 40;

type DataTableProps = Omit<React.ComponentProps<"table">, "ref"> & {
  /** The table has a row checkbox column ({@link CHECKBOX_COLUMN} wide) — it stays put when the table scrolls sideways. */
  checkbox?: boolean;
  /** The widths, in px, of every other column that has one set (its header's `w-…`). */
  fixedWidths?: number[];
  /** The least width of a flexible column, when a page narrows it further than usual — beside noddo's panel. */
  nameMin?: number;
  /**
   * How many columns have no width and share the free space, Name included (default 1). Each is held at
   * {@link NAME_COLUMN_MIN} at least.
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
  /** What the reader looks at — filter, search, sorting, pages: rows with `data-row` move only when it stays the same. */
  view?: string;
};

/**
 * The one frame for a table of records: fixed layout, **Name never under {@link NAME_COLUMN_MIN}** (cut with … and a
 * tooltip, {@link TruncatedText}); too narrow, the table **scrolls sideways** with the checkbox and Name sticky (mark them
 * with {@link stickyColumn}). Replaces only Desact's `Table`; the cells are Desact's.
 */
export function DataTable({
  checkbox = false,
  fixedWidths = [],
  flexibleColumns = 1,
  nameMin = NAME_COLUMN_MIN,
  scroll = "x",
  surface = "page",
  scrollRef,
  frameClassName,
  after,
  view,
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
    checkboxWidth + fixedWidths.reduce((sum, w) => sum + w, 0) + Math.max(1, flexibleColumns) * nameMin;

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
      <ListMotion list={frame} view={view} />
      {after}
    </div>
  );
}

/**
 * Marks a header or a cell of the column that stays put when the table scrolls sideways: `"check"` the row checkbox,
 * `"name"` the Name column. Spread it on both the `TableHead` and every `TableCell` of that column.
 */
export const stickyColumn = (column: "check" | "name") => ({ "data-sticky": column }) as const;
