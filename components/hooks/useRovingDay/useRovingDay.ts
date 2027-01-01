"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The one day of a month grid in the tab order. It sits on the day last focused while that day is in the visible month
 * (`yyyy-MM`); otherwise on the first of `preferred` that is, else on the first of the month. Cells carry `data-day`.
 */
export const useRovingDay = (visibleMonth: string, preferred: (string | null | undefined)[]) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [focusedDay, setFocusedDay] = useState<string | null>(null);
  // Set when a key moved the focus, so the DOM focus moves after the render: the month may have changed, and the cell
  // the focus goes to did not exist before it.
  const focusAfterRender = useRef(false);
  const tabStop = [focusedDay, ...preferred].find((iso) => iso?.startsWith(visibleMonth)) ?? `${visibleMonth}-01`;

  // After every render: while the grid is loading, the cell comes with a later one.
  useEffect(() => {
    if (!focusAfterRender.current || !focusedDay) return;
    const cell = gridRef.current?.querySelector<HTMLElement>(`[data-day="${focusedDay}"]`);
    if (!cell) return;
    focusAfterRender.current = false;
    cell.focus();
  });

  const moveFocusTo = (iso: string) => {
    focusAfterRender.current = true;
    setFocusedDay(iso);
  };

  return { gridRef, tabStop, setFocusedDay, moveFocusTo };
};
