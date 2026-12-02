/** Pay periods (`hris-api` `PayDTOs`, SALARY_DESIGN.md § 7.2). */
import type { Money } from "./salary";

export type PayPeriodStatus = "OPEN" | "FINISHED" | "CLOSED";

export type PayLineKind =
  | "SALARY"
  | "HOURS"
  | "NOT_EMPLOYED"
  | "MISSING_DAYS"
  | "UNPAID_LEAVE"
  | "OVERTIME"
  | "DAY_OFF_WORK"
  | "EXTRA"
  | "CORRECTION";

/** A run of days at one salary — a SALARY line whose salary changed inside the period (SK04). */
export type PaySegmentDTO = { from: string; to: string; amount: number };

/**
 * One line, signed. `dates` lists the days of NOT_EMPLOYED, MISSING_DAYS and UNPAID_LEAVE; `rate` is what a quantity was
 * priced at, in the period's currency; `label` and `detail` are an extra's; a CORRECTION says what it corrects.
 */
export type PayLineDTO = {
  kind: PayLineKind;
  amount: number;
  label: string | null;
  detail: string | null;
  from: string | null;
  to: string | null;
  /** Empty when the line is not about days. */
  dates: string[];
  days: number | null;
  minutes: number | null;
  rate: number | null;
  extraKind: "BONUS" | "ALLOWANCE" | null;
  correctsPeriodStart: string | null;
  correctsKind: PayLineKind | null;
  segments: PaySegmentDTO[] | null;
};

/** One person's period in one currency. */
export type PayPeriodDTO = {
  periodStart: string;
  periodEnd: string;
  status: PayPeriodStatus;
  currency: string;
  basis: "MONTH" | "HOUR";
  salary: number;
  takenOff: number;
  added: number;
  toBePaid: number;
  loggedMinutes: number | null;
  hourlyRate: Money | null;
  /** Counted against attendance (SD3): missing days and overtime apply. */
  tracksAttendance: boolean;
  lines: PayLineDTO[];
};

export type PayTotalDTO = { currency: string; toBePaid: number; salary: number; takenOff: number; added: number };

/**
 * `GET /users/{id}/salary/pay-periods?year=`: closed periods, the latest first. `firstPeriodEnd` (PP07): when nothing is
 * stored yet, the day the current period ends.
 */
export type PayPeriodsDTO = {
  years: number[];
  firstPeriodEnd: string | null;
  items: PayPeriodDTO[];
  totals: PayTotalDTO[];
};
