"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether an answer given in the inbox's panel can still be undone. Its row stays and its count stands until then,
 * though the server already leaves it out: whoever reads the two waits.
 */
let held = false;
const listeners = new Set<() => void>();

export const setAnswersHeld = (next: boolean) => {
  if (held === next) return;
  held = next;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useAnswersHeld = (): boolean => useSyncExternalStore(subscribe, () => held, () => false);
