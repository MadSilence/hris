"use client";

import { useMemo } from "react";
import { useUrlState } from "@/components/utils/useUrlState/useUrlState";
import type { FilterDTO } from "@/models/user/fields";

export type AttendanceTab = "hours" | "missing";
export type AttendanceGroup = "none" | "team" | "department";

const readGroup = (raw: string | null): AttendanceGroup =>
  raw === "team" || raw === "department" ? raw : "none";

/**
 * What the Attendance page is looking at — tab, a day of the pay period, search, filters, grouping, the saved view —
 * held in the URL, so coming back from a person lands on the same view and a link reproduces it. No `date` means the
 * period holding the company's today.
 */
export type AttendanceView = {
  tab: AttendanceTab;
  date: string | null;
  query: string;
  filters: FilterDTO[];
  group: AttendanceGroup;
  view: string | null;
  /** The query string that reproduces this view. */
  search: string;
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

export const viewFromParams = (params: URLSearchParams): AttendanceView => {
  const date = params.get("date");
  return {
    tab: params.get("tab") === "missing" ? "missing" : "hours",
    date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
    query: params.get("q") ?? "",
    filters: readFilters(params.get("filters")),
    group: readGroup(params.get("group")),
    view: params.get("view"),
    search: params.toString(),
  };
};

export const useAttendanceView = () => {
  const { params, setParams } = useUrlState();
  const view = useMemo(() => viewFromParams(new URLSearchParams(params.toString())), [params]);
  return {
    view,
    setTab: (tab: AttendanceTab) => setParams({ tab: tab === "hours" ? null : tab }),
    setDate: (date: string | null) => setParams({ date }),
    setQuery: (q: string) => setParams({ q: q || null }),
    setFilters: (filters: FilterDTO[], viewId: string | null) =>
      setParams({ filters: filters.length ? JSON.stringify(filters) : null, view: viewId }),
    setGroup: (group: AttendanceGroup) => setParams({ group: group === "none" ? null : group }),
    /** A saved view replaces search, filters, grouping and tab at once. */
    apply: (viewId: string | null, state: { q?: string; filters?: FilterDTO[]; group?: AttendanceGroup; tab?: AttendanceTab }) =>
      setParams({
        view: viewId,
        q: state.q || null,
        filters: state.filters?.length ? JSON.stringify(state.filters) : null,
        group: state.group && state.group !== "none" ? state.group : null,
        tab: state.tab && state.tab !== "hours" ? state.tab : null,
      }),
  };
};
