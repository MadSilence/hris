"use client";

import { useCallback } from "react";
import { useShortDates } from "@/lib/date";

/**
 * A date as Salary writes it in a sentence or a cell — words, never numbers, and the year even in this one: "1 Apr
 * 2026", "on 1 Apr 2027". `hideYear` where the period already says which year ("paid in EUR until 30 Nov").
 */
export const useSalaryDate = () => {
  const { date } = useShortDates();
  return useCallback(
    (value: string | Date | null | undefined, options?: { hideYear?: boolean }) =>
      date(value, options?.hideYear ? { hideYear: true } : { withYear: true }),
    [date],
  );
};
