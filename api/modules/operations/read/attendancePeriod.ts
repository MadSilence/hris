import { hrisApiAttendanceService } from "@/api/modules/attendance/services";
import type { AttendancePeriod } from "@/models/attendance";
import type { OperationError, PropertySchema } from "../operation";

/** Two months: a longer period is the Attendance page's, not a question's. */
export const MAX_PERIOD_DAYS = 62;

export const PERIOD_PROPERTIES = {
  from: { type: "string", format: "date", description: "The first day. Left out with to: the company's current period." },
  to: { type: "string", format: "date", description: "The last day." },
} as const satisfies Record<string, PropertySchema>;

export const hours = (minutes: number): number => Math.round((minutes / 60) * 100) / 100;

const refused = (message: string): OperationError => ({ error: { code: "INVALID_ARGUMENTS", message } });

/** The asked period, or the company's current one, where only the days up to today are owed — as the page counts it. */
export const attendancePeriod = async (from?: string, to?: string): Promise<AttendancePeriod | OperationError> => {
  if (!from !== !to) return refused("Give both the first and the last day, or neither for the current period.");
  if (from && to) {
    const days = Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;
    if (days < 1) return refused("The period needs a first day on or before its last day.");
    if (days > MAX_PERIOD_DAYS) return refused(`The period is at most ${MAX_PERIOD_DAYS} days; ask for a shorter one.`);
  }
  const current = await hrisApiAttendanceService.payPeriod();
  if (from && to && (from !== current.from || to !== current.to)) return { from, to };
  return { from: current.from, to: current.to, expectedUntil: current.today };
};
