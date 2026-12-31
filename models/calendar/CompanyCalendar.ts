import type { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
export interface CompanyCalendarUser {
  id: string;
  firstName: string | null;
  lastName: string | null;
  /** What the person goes by in place of the first name; the name shown is `displayName`. */
  preferredName?: string | null;
  email: string;
  avatarUrl: string | null;
  /** The job title under the name, as the board draws it; null when there is none or it is not to be seen. */
  jobName?: string | null;
}

export interface CompanyCalendarPeoplePage {
  users: CompanyCalendarUser[];
  nextCursor: string | null;
}

export type CompanyCalendarDayPart = "FULL_DAY" | "HALF_DAY";

/**
 * A public holiday as one span on a person's row. Dates are **observed** and clipped to the window; `nominalDate` is
 * the legal date when the day was moved, else null.
 */
export interface CompanyCalendarMark {
  userId: string;
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  nominalDate: string | null;
  dayPart: CompanyCalendarDayPart;
  calendarId: string;
  calendarName: string | null;
}

/**
 * One person's leave on the board, clipped to the window. **A field that is missing is a field the reader
 * may not have** — the server leaves it out (the disclosure rule):
 * no `leaveTypeName` means the bar says "Time off" in a neutral tone; no `requestId` means it is not a link.
 * `status` is `PENDING` / `CANCELLATION_PENDING` only for a reader who may see a request still being decided.
 */
export interface CompanyCalendarAbsence {
  userId: string;
  startDate: string;
  endDate: string;
  status: "APPROVED" | "PENDING" | "CANCELLATION_PENDING";
  leaveTypeName?: string;
  /** The policy, which the bar is named after and coloured by — under the same rule as the type. */
  policyName?: string;
  policyColor?: string;
  requestId?: string;
  /** The request's current step can be signed by the reader. */
  awaitingYou?: boolean;
  /**
   * The leave card's comment and length: only for the person and a holder of `PEOPLE.TIME_OFF` over them. `amount` is the whole request's, in `unit`.
   */
  comment?: string;
  amount?: number;
  unit?: "DAYS" | "HOURS";
  /** The request's own dates, not cut to the window — `startDate`/`endDate` are the bar's. */
  requestStartDate?: string;
  requestEndDate?: string;
  /** Beside `amount`, under the same rule: WORKING_DAYS reads "5 working days", CALENDAR_DAYS "5 days". */
  countingMode?: "WORKING_DAYS" | "CALENDAR_DAYS";
  /**
   * The half of the request's own first and last day (`requestStartDate` / `requestEndDate`) — absent for a whole day.
   * A bar draws the half only where its own edge is the request's (the board cuts bars to the loaded days).
   */
  startPart?: TimeOffDayPart;
  endPart?: TimeOffDayPart;
  /** The hours of leave taken by the hour. */
  fromHour?: number | null;
  toHour?: number | null;
  /** The person's first working day after the leave, by their own schedule and holidays; absent when none is near. */
  backOn?: string | null;
}

/**
 * The one dimension the board's rows can be grouped by — one at a time, never nested. Each is a
 * registry field (`sys:department`, `sys:team`, `sys:office`), and grouping by it needs the same
 * company-wide read grant that filtering by it does.
 */
export type CompanyCalendarGrouping = "DEPARTMENT" | "TEAM" | "OFFICE";

/**
 * One group header; `id` and `name` are null for the "no value" group, always sent last. A person in two teams is a
 * row and a count under each.
 */
export interface CompanyCalendarGroup {
  id: string | null;
  name: string | null;
  count: number;
}
