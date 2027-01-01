import { hrisApiAttendanceService } from "@/api/modules/attendance/services";
import type { AttendancePeriod } from "@/models/attendance";
import { refused, type OperationError, type PropertySchema } from "../operation";
import { windowProblem } from "./window";

/** Two months: a longer period is the Attendance page's, not a question's. */
export const MAX_PERIOD_DAYS = 62;

export const PERIOD_PROPERTIES = {
  from: { type: "string", format: "date", description: "The first day. Left out with to: the company's current period." },
  to: { type: "string", format: "date", description: "The last day." },
} as const satisfies Record<string, PropertySchema>;

export const hours = (minutes: number): number => Math.round((minutes / 60) * 100) / 100;

/** The asked period, or the company's current one, where only the days up to today are owed — as the page counts it. */
export const attendancePeriod = async (from?: string, to?: string): Promise<AttendancePeriod | OperationError> => {
  if (!from !== !to) return refused("Give both the first and the last day, or neither for the current period.");
  if (from && to) {
    const outside = windowProblem(from, to, MAX_PERIOD_DAYS, "period");
    if (outside) return outside;
  }
  const current = await hrisApiAttendanceService.payPeriod();
  if (from && to && (from !== current.from || to !== current.to)) return { from, to };
  return { from: current.from, to: current.to, expectedUntil: current.today };
};
