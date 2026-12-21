"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";

/** A column of a grid row, in order; a `fixed` one keeps its track and is not measured. */
export type MeasuredColumn = { id: string; fixed?: string };

/** The rows measured: a grid table's titles and rows, and anything laid on their columns (a pinned total). */
const MEASURED_ROWS = '[data-grid-row][role="row"], [data-grid-measure]';

/** Where the returned map keeps a column's title width, apart from its widest cell: a title is what a column never cuts. */
export const headWidthKey = (id: string) => `head\u0000${id}`;

/**
 * Each column's content width in a CSS-grid table, measured: the drawn rows and the titles are laid out once at their
 * natural width before paint, and the widest cell per column is kept. Only what is drawn counts, so a width grows
 * while a windowed list scrolls and starts over when `measureKey` changes.
 */
export function useMeasuredColumns(
  box: RefObject<HTMLElement | null>,
  columns: readonly MeasuredColumn[],
  measureKey: unknown,
  drawn: unknown,
): ReadonlyMap<string, number> {
  const columnsKey = columns.map((c) => `${c.id}\t${c.fixed ?? ""}`).join("\n");
  const [widths, setWidths] = useState<ReadonlyMap<string, number>>(() => new Map());
  const seen = useRef<{ key: unknown; widths: Map<string, number> }>({ key: undefined, widths: new Map() });

  useLayoutEffect(() => {
    const cols = columnsKey.split("\n").map((line) => {
      const [id, fixed] = line.split("\t");
      return { id, fixed: fixed || undefined };
    });
    const el = box.current;
    if (!el) return;
    if (seen.current.key !== measureKey) seen.current = { key: measureKey, widths: new Map() };
    const rows = Array.from(el.querySelectorAll<HTMLElement>(MEASURED_ROWS));
    if (rows.length === 0) return;
    const natural = cols.map((c) => c.fixed ?? "max-content").join(" ");
    const kept = rows.map((row) => row.style.gridTemplateColumns);
    for (const row of rows) row.style.gridTemplateColumns = natural;
    const next = seen.current.widths;
    for (const row of rows) {
      const head = row.dataset.gridRow === "head";
      cols.forEach((c, i) => {
        if (c.fixed) return;
        const cell = row.children[i];
        const width = cell ? Math.ceil(cell.getBoundingClientRect().width) : 0;
        if (width > (next.get(c.id) ?? 0)) next.set(c.id, width);
        if (head && width > (next.get(headWidthKey(c.id)) ?? 0)) next.set(headWidthKey(c.id), width);
      });
    }
    rows.forEach((row, i) => {
      row.style.gridTemplateColumns = kept[i];
    });
    const changed = (key: string) => widths.get(key) !== next.get(key);
    if (cols.some((c) => !c.fixed && (changed(c.id) || changed(headWidthKey(c.id))))) setWidths(new Map(next));
  }, [box, columnsKey, measureKey, widths, drawn]);

  return widths;
}
