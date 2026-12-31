import type { AttendancePeriod } from "@/models/attendance";
import type { FilterDTO } from "@/models/user/fields";

export const attendanceQueryKeys = {
  root: ["ATTENDANCE"] as const,
  log: (userId: string, period: AttendancePeriod) =>
    ["ATTENDANCE", "LOG", userId, period.from, period.to, period.expectedUntil ?? null] as const,
  report: (params: AttendancePeriod & { q: string; filters: FilterDTO[]; missingOnly?: boolean; groupBy?: "TEAM" | "DEPARTMENT" | null }) =>
    ["ATTENDANCE", "REPORT", params] as const,
  payPeriod: (date: string | null) => ["ATTENDANCE", "PAY_PERIOD", date] as const,
  myWeek: ["ATTENDANCE", "MY_WEEK"] as const,
  views: ["ATTENDANCE_VIEWS"] as const,
  capabilities: (userId: string) => ["ATTENDANCE", "CAPABILITIES", userId] as const,
  workSchedules: (userId: string) => ["ATTENDANCE", "WORK_SCHEDULES", userId] as const,
  personalSchedules: ["ATTENDANCE", "WORK_SCHEDULES"] as const,
  exportPreview: (params: AttendancePeriod & { q: string; filters: FilterDTO[] }) =>
    ["ATTENDANCE", "EXPORT_PREVIEW", params] as const,
  notLogging: ["ATTENDANCE", "NOT_LOGGING"] as const,
};
