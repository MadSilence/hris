"use client";

import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type {
  AttendanceCapabilities,
  AttendanceExportPreview,
  AttendanceExportRequest,
  AttendanceNotLogging,
  PersonWorkSchedules,
  AttendanceLog,
  AttendanceMyWeek,
  AttendancePayPeriod,
  AttendancePeriod,
  AttendanceView,
  AttendanceReportPage,
  AttendanceReportRequest,
  WorkSchedule,
} from "@/models/attendance";
import type { FilterDTO } from "@/models/user/fields";
import { salaryQueryKeys } from "@/components/modules/salary/hooks/salaryQueryKeys";
import { attendanceQueryKeys } from "./attendanceQueryKeys";

const REPORT_PAGE = 50;

/** One person's period, day by day — the person page and the profile tab read the same thing. */
export const useAttendanceLog = (userId: string | null, period: AttendancePeriod | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<AttendanceLog>({
    queryKey: attendanceQueryKeys.log(userId ?? "", period ?? { from: "", to: "" }),
    queryFn: () => {
      const query = new URLSearchParams({ from: period!.from, to: period!.to });
      if (period!.expectedUntil) query.set("expectedUntil", period!.expectedUntil);
      return internalApiClient.get<AttendanceLog>(`/attendance/users/${userId}/log?${query.toString()}`);
    },
    enabled: Boolean(userId && period),
    placeholderData: keepPreviousData,
  });
};

/**
 * The overview: people over a period, a page at a time. The first page carries how many people the
 * whole report covers.
 */
export const useAttendanceReport = (
  params: AttendancePeriod & { q: string; filters: FilterDTO[]; missingOnly?: boolean; groupBy?: "TEAM" | "DEPARTMENT" | null },
  enabled = true,
) => {
  const { internalApiClient } = useAppDataContext();
  return useInfiniteQuery<AttendanceReportPage>({
    queryKey: attendanceQueryKeys.report(params),
    initialPageParam: null,
    queryFn: ({ pageParam }) => internalApiClient.query<AttendanceReportPage>("/attendance/report", {
      from: params.from,
      to: params.to,
      expectedUntil: params.expectedUntil ?? null,
      q: params.q.trim().length >= 2 ? params.q.trim() : null,
      filters: params.filters.length ? params.filters : null,
      cursor: (pageParam as string | null) ?? null,
      limit: REPORT_PAGE,
      missingOnly: params.missingOnly ?? null,
      groupBy: params.groupBy ?? null,
    } satisfies AttendanceReportRequest),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    placeholderData: keepPreviousData,
    enabled,
  });
};

/**
 * The company's pay period holding `date` (today when null) — every Attendance screen's window. The server knows where
 * the company's periods start, so the screens step by asking again with `previousFrom` / `nextFrom`.
 */
export const usePayPeriod = (date: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<AttendancePayPeriod>({
    queryKey: attendanceQueryKeys.payPeriod(date),
    queryFn: () =>
      internalApiClient.get<AttendancePayPeriod>(
        `/attendance/period${date ? `?${new URLSearchParams({ date }).toString()}` : ""}`),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
};

/** Home's My time: the reader's own week. */
export const useMyAttendanceWeek = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<AttendanceMyWeek>({
    queryKey: attendanceQueryKeys.myWeek,
    queryFn: () => internalApiClient.get<AttendanceMyWeek>("/attendance/me/week"),
    enabled,
  });
};

/** The reader's saved views of the Attendance page, in their order. */
export const useAttendanceViews = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<AttendanceView[]>({
    queryKey: attendanceQueryKeys.views,
    queryFn: () => internalApiClient.get<AttendanceView[]>("/attendance/views"),
    staleTime: 60 * 1000,
    enabled,
  });
};

/** What the caller may do on this person's attendance — answered by the server. */
export const useAttendanceCapabilities = (userId: string | null) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<AttendanceCapabilities>({
    queryKey: attendanceQueryKeys.capabilities(userId ?? ""),
    queryFn: () => internalApiClient.get<AttendanceCapabilities>(`/attendance/users/${userId}/capabilities`),
    enabled: Boolean(userId),
  });
};

export const useWorkSchedules = (userId: string | null, enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<WorkSchedule[]>({
    queryKey: attendanceQueryKeys.workSchedules(userId ?? ""),
    queryFn: () => internalApiClient.get<WorkSchedule[]>(`/attendance/users/${userId}/work-schedules`),
    enabled: Boolean(userId) && enabled,
  });
};

/** The export file's first rows and its size, as the server will write it. */
export const useAttendanceExportPreview = (
  params: AttendancePeriod & { q: string; filters: FilterDTO[] },
  enabled: boolean,
) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<AttendanceExportPreview>({
    queryKey: attendanceQueryKeys.exportPreview(params),
    queryFn: () => internalApiClient.query<AttendanceExportPreview>("/attendance/export/preview", {
      from: params.from,
      to: params.to,
      expectedUntil: params.expectedUntil ?? null,
      q: params.q.trim().length >= 2 ? params.q.trim() : null,
      filters: params.filters.length ? params.filters : null,
    } satisfies AttendanceExportRequest),
    enabled,
  });
};

/** The people whose hours are not counted — Settings › Attendance. */
export const useAttendanceNotLogging = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<AttendanceNotLogging[]>({
    queryKey: attendanceQueryKeys.notLogging,
    queryFn: () => internalApiClient.get<AttendanceNotLogging[]>("/attendance/not-logging"),
    enabled,
  });
};

/**
 * Everything an attendance write can have changed (a day, totals, the overview, the norm) — so the whole module is refetched,
 * and Salary with it: hours, schedules and the period's first day are what a pay period is counted from.
 */
export const useInvalidateAttendance = () => {
  const queryClient = useQueryClient();
  return () => Promise.all([
    queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.root }),
    queryClient.invalidateQueries({ queryKey: salaryQueryKeys.root }),
  ]);
};

/** Everybody who works a schedule of their own, for Settings. */
export const usePersonalSchedules = (enabled = true) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PersonWorkSchedules[]>({
    queryKey: attendanceQueryKeys.personalSchedules,
    queryFn: () => internalApiClient.get<PersonWorkSchedules[]>("/attendance/personal-schedules"),
    enabled,
  });
};
