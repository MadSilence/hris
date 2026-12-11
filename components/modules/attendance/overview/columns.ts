import { formatMinutes, type AttendanceReportRow } from "@/models/attendance";
import type { Messages } from "@/i18n/messages";
import { displayName } from "@/models/user/personName";

export const personName = (p: AttendanceReportRow["person"]) => displayName(p) || p.email || "";

export type AttendanceColumnLabelKey = `columns.${keyof Messages["attendance"]["columns"]}`;

type AttendanceColumn = {
  key: string;
  /** The heading, a key of the `attendance` catalogue. */
  labelKey: AttendanceColumnLabelKey;
  value: (r: AttendanceReportRow) => string;
};

/** The five numbers of the export's summary sheet, in its order — its preview prints them as the file will. */
export const ATTENDANCE_COLUMNS: readonly AttendanceColumn[] = [
  { key: "expectedDays", labelKey: "columns.expectedDays", value: (r) => String(r.totals.expectedDays) },
  { key: "loggedDays", labelKey: "columns.loggedDays", value: (r) => String(r.totals.loggedDays) },
  { key: "expectedHours", labelKey: "columns.expectedHours", value: (r) => formatMinutes(r.totals.expectedMinutes) },
  { key: "loggedHours", labelKey: "columns.loggedHours", value: (r) => formatMinutes(r.totals.loggedMinutes) },
  { key: "overtimeHours", labelKey: "columns.overtimeHours", value: (r) => formatMinutes(r.totals.overtimeMinutes) },
];
