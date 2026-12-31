import { WEEKDAY_FIELDS, type AttendancePayPeriod, type WeekdayHoursKey, type WorkSchedule, type WorkScheduleWriteRequest } from "@/models/attendance";
import { parseDuration } from "@/components/modules/attendance/lib";
import { hoursOfMinutes } from "./scheduleHours";

export type CompanyWeek = Pick<AttendancePayPeriod, "today" | "workingDays" | "dailyNormMinutes" | "closedUntil">;

const DAY_MINUTES = 24 * 60;

/** The minutes of each day a new schedule starts from: the schedule in force, else the company's own week. */
export const startingMinutes = (
  schedule: WorkSchedule | null,
  company: Pick<CompanyWeek, "workingDays" | "dailyNormMinutes"> | null,
): Record<WeekdayHoursKey, number> => {
  const works = new Set((company?.workingDays ?? []).map((day) => `${day.toLowerCase()}Hours`));
  return Object.fromEntries(WEEKDAY_FIELDS.map(({ key }) => [
    key,
    schedule ? Number(schedule[key]) * 60 : works.has(key) ? company?.dailyNormMinutes ?? 0 : 0,
  ])) as Record<WeekdayHoursKey, number>;
};

/** The minutes of a day as typed, `7:30` or `7.5`; null when it is no time of one day. */
const dayMinutes = (text: string): number | null => {
  const minutes = parseDuration(text);
  return minutes !== null && minutes >= 0 && minutes <= DAY_MINUTES ? minutes : null;
};

/** A day off is written as 0. */
export const isDayHours = (text: string): boolean => dayMinutes(text) !== null;

export const isWorkingDayHours = (text: string): boolean => (dayMinutes(text) ?? 0) > 0;

/** @param typed what a day holds; null for a day off */
export const scheduleBody = (from: string, typed: (day: WeekdayHoursKey) => string | null): WorkScheduleWriteRequest => {
  const body = { effectiveFrom: from } as WorkScheduleWriteRequest;
  for (const { key } of WEEKDAY_FIELDS) body[key] = hoursOfMinutes(dayMinutes(typed(key) ?? "") ?? 0);
  return body;
};
