"use client";

import { createContext, useContext } from "react";

/** What a person chose for themselves over the company's; null on each follows the company. */
export type PersonalFormat = {
  dateFormat?: "WORDS" | "DMY" | "MDY" | "ISO" | null;
  timeFormat?: "H24" | "H12" | null;
  weekStart?: string | null;
};

/**
 * Kept apart from `lib/date`, which server components read too: a context created there fails every page at
 * request time, and neither `tsc` nor jest notices.
 */
export const PersonalFormatContext = createContext<PersonalFormat | null>(null);

/** Null outside the signed-in app and until the person's settings arrive. */
export function useOptionalPersonalFormat(): PersonalFormat | null {
  return useContext(PersonalFormatContext);
}
