"use client";

import { useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";

const PARAM = "view";

/**
 * Which part of a list the address asks for (`?view=archived`, `?view=trash`), and the way to switch it: a link opens
 * it, and the address says what is on the screen. The rest of the address stays.
 */
export const useViewInAddress = <V extends string>(views: readonly V[]): [V | null, (next: V | null) => void] => {
  const raw = useSearchParams()?.get(PARAM);
  const asked = views.find((one) => one === raw) ?? null;
  const [view, setView] = useState<V | null>(asked);
  // A link followed while the list is open changes the address only.
  const [seen, setSeen] = useState(asked);
  if (asked !== seen) {
    setSeen(asked);
    setView(asked);
  }

  const change = useCallback((next: V | null) => {
    setView(next);
    const url = new URL(window.location.href);
    if (next === null) url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, next);
    // `null`, not the current state: Next tells `useSearchParams` only about a state that is not its own.
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, []);

  return [view, change];
};

const ARCHIVED = ["archived"] as const;

/** A list's Archived switch, kept in the address as `?view=archived`. */
export const useArchivedView = (): [boolean, (archived: boolean) => void] => {
  const [view, change] = useViewInAddress(ARCHIVED);
  return [view === "archived", useCallback((archived) => change(archived ? "archived" : null), [change])];
};
