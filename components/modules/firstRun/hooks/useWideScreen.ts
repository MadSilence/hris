"use client";

import * as React from "react";

/** The width from which the welcome stands in two columns; `.fr-steps` in styles/globals.css changes at the same one. */
const WIDE = "(min-width: 1024px)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Whether the welcome has room for the card beside the step — and so for a code to scan with another device. */
export const useWideScreen = (): boolean =>
  React.useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => false);
