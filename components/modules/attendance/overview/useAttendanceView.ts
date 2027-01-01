"use client";

import { isCalendarDay } from "@/lib/date";
import { readFilters } from "@/lib/filtersInAddress";
import { useMemo } from "react";
import { useUrlState } from "@/components/utils/useUrlState/useUrlState";
import type { PeopleGrouping } from "@/components/ui/Grouping";
import type { FilterDTO } from "@/models/user/fields";

export type AttendanceTab = "hours" | "missing";
/** The groupings the attendance report knows. */
export type AttendanceGroup = Exclude<PeopleGrouping, "OFFICE">;

export const isAttendanceGrouping = (grouping: PeopleGrouping): grouping is AttendanceGroup => grouping !== "OFFICE";

/** An address and a saved view write a grouping in small letters; anything else is no grouping. */
export const groupOf = (raw: string | null | undefined): AttendanceGroup | null =>
  raw === "team" ? "TEAM" : raw === "department" ? "DEPARTMENT" : null;

export const savedGroup = (group: AttendanceGroup | null): "none" | "team" | "department" =>
  group === "TEAM" ? "team" : group === "DEPARTMENT" ? "department" : "none";

const groupParam = (group: AttendanceGroup | null | undefined) => (group ? savedGroup(group) : null);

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
  group: AttendanceGroup | null;
  view: string | null;
  /** The query string that reproduces this view. */
  search: string;
};

export const viewFromParams = (params: URLSearchParams): AttendanceView => {
  const date = params.get("date");
  return {
    tab: params.get("tab") === "missing" ? "missing" : "hours",
    date: date && isCalendarDay(date) ? date : null,
    query: params.get("q") ?? "",
    filters: readFilters(params.get("filters")),
    group: groupOf(params.get("group")),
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
    // A search, a filter or a grouping changed by hand is no longer what the saved view keeps.
    setQuery: (q: string) => setParams({ q: q || null, view: null }),
    setFilters: (filters: FilterDTO[], viewId: string | null) =>
      setParams({ filters: filters.length ? JSON.stringify(filters) : null, view: viewId }),
    setGroup: (group: AttendanceGroup | null) => setParams({ group: groupParam(group), view: null }),
    /** A saved view replaces search, filters, grouping and tab at once. */
    apply: (viewId: string | null, state: { q?: string; filters?: FilterDTO[]; group?: AttendanceGroup | null; tab?: AttendanceTab }) =>
      setParams({
        view: viewId,
        q: state.q || null,
        filters: state.filters?.length ? JSON.stringify(state.filters) : null,
        group: groupParam(state.group),
        tab: state.tab && state.tab !== "hours" ? state.tab : null,
      }),
  };
};
