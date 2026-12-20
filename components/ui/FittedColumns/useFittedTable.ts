"use client";

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { fitWidths, type ColumnFit } from "./fittedColumns";

/** A column of an HTML table: fitted to its content, or a fixed width in px (a checkbox, a row's hover actions). */
export type TableColumn = ColumnFit | number;

export type FittedTable = {
  /** The table's scrolling box (`DataTable`'s `scrollRef`). */
  frameRef: (el: HTMLElement | null) => void;
  /** The style of column `i`'s title cell; a fixed-layout table takes every column's width from it. */
  head: (i: number) => CSSProperties | undefined;
  /** Each column's least width, in order — the table's least width is their sum. */
  least: number[];
};

const leastOf = (c: TableColumn) => (typeof c === "number" ? c : c.least);

/**
 * The fitted widths of a `table-fixed` table inside the box given to `frameRef`. The table is laid out once at its
 * natural width before paint and each column's title cell is read, so a column's width is its widest cell; the frame's
 * width is then shared by those widths (`fitWidths`) and kept in step as the frame resizes.
 */
export function useFittedTable(
  columns: readonly TableColumn[],
  measureKey: unknown,
  drawn: unknown,
): FittedTable {
  const columnsKey = JSON.stringify(columns);
  const [naturals, setNaturals] = useState<(number | undefined)[]>([]);
  const [available, setAvailable] = useState(0);
  const [el, setEl] = useState<HTMLElement | null>(null);
  const seen = useRef<{ key: unknown; widths: (number | undefined)[] }>({ key: undefined, widths: [] });

  useLayoutEffect(() => {
    if (!el) return;
    setAvailable(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setAvailable(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [el]);

  useLayoutEffect(() => {
    const cols = JSON.parse(columnsKey) as TableColumn[];
    const table = el?.querySelector("table");
    if (!el || !table) return;
    const heads = Array.from(table.querySelectorAll<HTMLElement>("thead tr:first-child > th"));
    if (heads.length !== cols.length) return;
    if (seen.current.key !== measureKey) seen.current = { key: measureKey, widths: [] };
    const kept = { layout: table.style.tableLayout, width: table.style.width, minWidth: table.style.minWidth };
    const keptHeads = heads.map((h) => h.style.width);
    table.style.tableLayout = "auto";
    table.style.width = "max-content";
    table.style.minWidth = "0";
    for (const h of heads) h.style.width = "";
    const next = seen.current.widths;
    heads.forEach((h, i) => {
      if (typeof cols[i] === "number") return;
      const width = Math.ceil(h.getBoundingClientRect().width);
      if (width > (next[i] ?? 0)) next[i] = width;
    });
    table.style.tableLayout = kept.layout;
    table.style.width = kept.width;
    table.style.minWidth = kept.minWidth;
    heads.forEach((h, i) => {
      h.style.width = keptHeads[i];
    });
    if (cols.some((_, i) => naturals[i] !== next[i])) setNaturals([...next]);
    // Rows arriving can bring the page's scrollbar, and the observer has been seen to miss that narrowing.
    setAvailable(el.clientWidth);
  }, [el, columnsKey, measureKey, naturals, drawn]);

  return useMemo(() => {
    const cols = JSON.parse(columnsKey) as TableColumn[];
    const least = cols.map(leastOf);
    if (available <= 0) return { frameRef: setEl, head: () => undefined, least };
    const fixed = cols.reduce<number>((sum, c) => sum + (typeof c === "number" ? c : 0), 0);
    const fitted = cols.flatMap((c, i) => (typeof c === "number" ? [] : [{ fit: c, natural: naturals[i] }]));
    const shared = fitWidths(
      fitted.map((f) => f.fit),
      fitted.map((f) => f.natural),
      available - fixed,
    );
    let next = 0;
    const widths = cols.map((c) => (typeof c === "number" ? c : shared[next++]));
    return { frameRef: setEl, head: (i: number) => ({ width: widths[i] }), least };
  }, [columnsKey, naturals, available]);
}

/** What a `DataTable` whose first column is the sticky Name takes from a fitted table: its frame and its least width. */
export const fittedFrame = (fit: FittedTable) => ({
  scrollRef: fit.frameRef,
  nameMin: fit.least[0],
  fixedWidths: fit.least.slice(1),
});

/** The same least width for a list still loading, which has nothing to measure. */
export const leastWidths = (columns: readonly TableColumn[]) => ({
  nameMin: leastOf(columns[0]),
  fixedWidths: columns.slice(1).map(leastOf),
});

/** A title cell of a list still loading: the column's likely width, the spare room shared in proportion to it. */
export const guessedHead = (c: TableColumn): CSSProperties => ({ width: typeof c === "number" ? c : c.guess });
