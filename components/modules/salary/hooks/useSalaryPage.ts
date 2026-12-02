"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { FilterDTO } from "@/models/user/fields";
import type { SalaryPayPeriodReportDTO, SalarySalariesReportDTO } from "@/models/salary";
import { salaryQueryKeys } from "./useSalaryQueries";

/** What both tabs of the Salary page ask for: the search (two letters or more), the filters and the currency pill. */
export type SalaryPageQuery = { q: string; filters: FilterDTO[]; currency: string | null };

const params = (entries: Record<string, string | null | undefined>): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(entries)) if (value) search.set(key, value);
  const text = search.toString();
  return text ? `?${text}` : "";
};

const common = (query: SalaryPageQuery) => ({
  q: query.q.trim().length >= 2 ? query.q.trim() : null,
  filters: query.filters.length ? JSON.stringify(query.filters) : null,
  currency: query.currency,
});

/**
 * The Pay period tab (SL01–SL16, SALARY_DESIGN.md § 7.3): every person of the reader's scope for one period, with the
 * currency counts and the totals. `periodStart` null opens on the last finished period (Q7). No paging: the pills'
 * counts and the pinned totals are over all of them, and grouping is done here.
 */
export const usePayPeriodReport = (periodStart: string | null, query: SalaryPageQuery) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<SalaryPayPeriodReportDTO>({
    queryKey: [...salaryQueryKeys.page, "PAY_PERIOD", periodStart, common(query)],
    queryFn: () =>
      internalApiClient.get<SalaryPayPeriodReportDTO>(`/salary/pay-period${params({ periodStart, ...common(query) })}`),
    placeholderData: keepPreviousData,
  });
};

/** The Salaries tab (SL17–SL22): everyone's current salary, last raise, since and next change; totals a month. */
export const useSalariesReport = (query: SalaryPageQuery, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<SalarySalariesReportDTO>({
    queryKey: [...salaryQueryKeys.page, "SALARIES", common(query)],
    queryFn: () => internalApiClient.get<SalarySalariesReportDTO>(`/salary/salaries${params(common(query))}`),
    enabled,
    placeholderData: keepPreviousData,
  });
};
