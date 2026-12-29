import type { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto";

/** One ready policy of a country's law. */
export interface LeaveLawPolicyDTO {
  key: string;
  name: string;
  category: LeaveTypeCategory;
  /** What it gives, in one line. */
  line: string;
  paid: boolean;
  /** The law does not ask for it. */
  ownChoice: boolean;
  /** The company has it already. */
  added: boolean;
  /** Null is as many as needed. */
  days: number | null;
  per: "YEAR" | "HALF_YEAR" | "QUARTER" | "MONTH" | "ONCE";
  counting: `${TimeOffPolicyCountingMode}`;
  /** Null when nothing moves to the next year; `max` null is all of it, `months` null is without end. */
  carryOver: { max: number | null; months: number | null } | null;
  waitMonths: number | null;
  paidFirstDays: number | null;
  /** The day of the leave a doctor's note is asked from; 0 always, null never. */
  noteFromDay: number | null;
}

/** A country whose law is ready as policies; `own` when the company is there. */
export interface LeaveLawCountryDTO {
  countryCode: string;
  own: boolean;
  policies: LeaveLawPolicyDTO[];
}
