"use client";

import { useMemo } from "react";
import { useUrlState } from "@/components/utils/useUrlState/useUrlState";
import type { FilterDTO } from "@/models/user/fields";
import { parseSalaryGrouping, type SalaryGrouping } from "./salaryGrouping";

export type SalaryPageTab = "PAY_PERIOD" | "SALARIES";
export type SalaryPageUnit = "MONTH" | "YEAR";

/** What the Salary page shows, in the address — so Export takes exactly the current view and a link reproduces it. */
export type SalaryPageView = {
  tab: SalaryPageTab;
  period: string | null;
  query: string;
  filters: FilterDTO[];
  currency: string | null;
  grouping: SalaryGrouping | null;
  unit: SalaryPageUnit;
};

const readFilters = (raw: string | null): FilterDTO[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FilterDTO[]) : [];
  } catch {
    return [];
  }
};

export const salaryViewFromParams = (params: URLSearchParams): SalaryPageView => {
  const period = params.get("period");
  const currency = params.get("currency");
  return {
    tab: params.get("tab") === "salaries" ? "SALARIES" : "PAY_PERIOD",
    period: period && /^\d{4}-\d{2}-\d{2}$/.test(period) ? period : null,
    query: params.get("q") ?? "",
    filters: readFilters(params.get("filters")),
    currency: currency && /^[A-Z]{3}$/.test(currency) ? currency : null,
    grouping: parseSalaryGrouping(params.get("group")),
    unit: params.get("unit") === "year" ? "YEAR" : "MONTH",
  };
};

export const useSalaryPageView = () => {
  const { params, setParams } = useUrlState();
  const view = useMemo(() => salaryViewFromParams(new URLSearchParams(params.toString())), [params]);
  return {
    view,
    setTab: (tab: SalaryPageTab) => setParams({ tab: tab === "SALARIES" ? "salaries" : null }),
    setPeriod: (period: string | null) => setParams({ period }),
    setQuery: (q: string) => setParams({ q }),
    setFilters: (filters: FilterDTO[]) => setParams({ filters: filters.length ? JSON.stringify(filters) : null }),
    setCurrency: (currency: string | null) => setParams({ currency }),
    setGrouping: (grouping: SalaryGrouping | null) => setParams({ group: grouping }),
    setUnit: (unit: SalaryPageUnit) => setParams({ unit: unit === "YEAR" ? "year" : null }),
  };
};
