"use client";

import { useCallback, useState } from "react";

/** Until the open card has been measured. */
const PICKED_ESTIMATE = 420;

export type Picked = { id: string; changing: boolean } | null;

/** What the next layout should bring into view: a branch just opened, a card, the lit cards, or everything. */
export type Pending = {
  kind: "branch" | "centre" | "fit" | "open" | "lit";
  id?: string;
  /** Centre at this zoom rather than the current one. */
  zoom?: number;
} | null;

/** Where the reader is on the chart: which branches are open, which card is, and what is to be brought into view. */
export function useChartPlace() {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [picked, setPicked] = useState<Picked>(null);
  const [pickedHeight, setPickedHeight] = useState(PICKED_ESTIMATE);
  const [pickedMeasured, setPickedMeasured] = useState(false);
  /** A card found for the reader and marked, not opened. */
  const [found, setFound] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const pickedId = picked?.id ?? null;

  const pick = useCallback(
    (id: string | null) => {
      setFound(null);
      setPicked(id ? { id, changing: false } : null);
      // The same card picked again is the same element: it is not measured anew, so its height stands.
      if (id === pickedId) return;
      setPickedHeight(PICKED_ESTIMATE);
      setPickedMeasured(false);
    },
    [pickedId],
  );

  const unfold = useCallback((ids: string[]) => setOpen((prev) => new Set([...prev, ...ids])), []);

  return {
    open,
    setOpen,
    unfold,
    picked,
    pickedId,
    setPicked,
    pick,
    pickedHeight,
    setPickedHeight,
    pickedMeasured,
    setPickedMeasured,
    found,
    setFound,
    pending,
    setPending,
  };
}

export type ChartPlace = ReturnType<typeof useChartPlace>;
