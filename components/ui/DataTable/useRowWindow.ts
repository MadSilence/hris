"use client";

import * as React from "react";

/** Below this many rows every row is drawn: windowing pays only on a long, endlessly scrolled list. */
export const WINDOW_FROM = 200;
const OVERSCAN = 15;

export type RowWindow = {
  /** The first row drawn, and one past the last. */
  start: number;
  end: number;
  /** Heights, in px, of the empty rows that stand in for the rows not drawn above and below. */
  before: number;
  after: number;
};

/**
 * Which rows of a list of equal-height rows the viewport needs: the visible ones and {@link OVERSCAN} either side.
 * Pure, so it is tested without a browser. `bodyTop` is where the first row starts in the scrolling box (the header
 * above it).
 */
export function windowOf(
  count: number,
  scrollTop: number,
  viewport: number,
  rowHeight: number,
  bodyTop: number,
  overscan = OVERSCAN,
): RowWindow {
  if (count < WINDOW_FROM || rowHeight <= 0 || viewport <= 0) return { start: 0, end: count, before: 0, after: 0 };
  const from = Math.max(0, scrollTop - bodyTop);
  const start = Math.max(0, Math.floor(from / rowHeight) - overscan);
  const end = Math.min(count, Math.ceil((from + viewport) / rowHeight) + overscan);
  return { start, end, before: start * rowHeight, after: (count - end) * rowHeight };
}

/**
 * Windowing for a long table (HARDENING_PLAN 5.4) — People, Attendance: only the rows near the viewport are in the
 * DOM, and two empty rows keep the scroll height, so the sticky header and columns, the endless-scroll sentinel after
 * the table and "Select all" over the loaded rows all work as before. Rows must be of one height; it is measured from
 * the first row drawn (`measure` goes on that row). Without a measurement — a short list, jsdom — every row is drawn.
 */
export function useRowWindow(count: number, scrollRef: React.RefObject<HTMLElement | null>) {
  const [view, setView] = React.useState({ scrollTop: 0, viewport: 0 });
  const [size, setSize] = React.useState({ rowHeight: 0, bodyTop: 0 });

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el || count < WINDOW_FROM) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      setView((v) => (v.scrollTop === el.scrollTop && v.viewport === el.clientHeight
        ? v
        : { scrollTop: el.scrollTop, viewport: el.clientHeight }));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    el.addEventListener("scroll", onScroll, { passive: true });
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onScroll);
    resize?.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      resize?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [scrollRef, count]);

  const rows = windowOf(count, view.scrollTop, view.viewport, size.rowHeight, size.bodyTop);

  /** Goes on the first row drawn: its height is every row's, its top (while it is row 0) is where the body starts. */
  const measure = React.useCallback(
    (row: HTMLElement | null) => {
      if (!row) return;
      const rowHeight = row.getBoundingClientRect().height;
      setSize((s) => {
        const bodyTop = rows.start === 0 ? row.offsetTop : s.bodyTop;
        return s.rowHeight === rowHeight && s.bodyTop === bodyTop ? s : { rowHeight, bodyTop };
      });
    },
    [rows.start],
  );

  return { ...rows, measure };
}
