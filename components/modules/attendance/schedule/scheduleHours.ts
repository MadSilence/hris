import { WEEKDAY_FIELDS, type WorkSchedule } from "@/models/attendance";

/** The schedule in force on a date: the latest one not after it. Rows arrive newest first. */
export const scheduleInForce = (schedules: WorkSchedule[], today?: string): WorkSchedule | null => {
  if (!today) return null;
  return schedules.find((schedule) => schedule.effectiveFrom <= today) ?? null;
};

/** Minutes as the hours a schedule stores, two decimals. */
export const hoursOfMinutes = (minutes: number): number => Math.round((minutes / 60) * 100) / 100;

/** Days are rounded to the minute before they are summed: five days of 7:20 are 36:40. */
export const weeklyMinutes = (schedule: WorkSchedule) =>
  WEEKDAY_FIELDS.reduce((sum, field) => sum + Math.round(Number(schedule[field.key] ?? 0) * 60), 0);
