"use client";

import { useCallback } from "react";
import { useShortDates } from "@/lib/date";

/**
 * A date as Salary writes it in a sentence or a cell — words, never numbers, the year only outside this one: "1 Apr",
 * "on 1 Apr 2027". `hideYear` where the period already says which year ("paid in EUR until 30 Nov").
 */
export const useSalaryDate = () => {
  const { date } = useShortDates();
  return useCallback(
    (value: string | Date | null | undefined, options?: { hideYear?: boolean }) =>
      date(value, options?.hideYear ? { hideYear: true } : undefined),
    [date],
  );
};
