"use client";

import { useWithheldPage } from "@/components/modules/assistant";

/** Tells noddo the page in view is withheld, so its panel offers Home's ideas rather than the refused page's. */
export function WithheldPageMark() {
  useWithheldPage();
  return null;
}
