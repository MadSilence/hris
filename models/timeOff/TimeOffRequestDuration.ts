import { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCountingMode";

/** Counted duration of a time-off period under a policy (working days vs calendar days). */
export type TimeOffRequestDuration = {
  amount: number;
  countingMode: TimeOffPolicyCountingMode;
  /** The picked days that are half-day holidays: each costs half a day. */
  halfDayHolidays?: string[];
  /**
   * A range that reaches into the next balance period is split by date between the two: one entry per period —
   * what the request takes from it and what it has before. Empty or absent inside one period.
   */
  periods?: TimeOffRequestPeriodPart[];
  /** No balance period holds the first day: the request would be refused as it stands. */
  noBalance?: boolean;
  /** When the first day precedes the policy's first day for this person, that day — the refusal names it. */
  appliesFrom?: string | null;
  /** A request of this length asks for a certificate. */
  certificateRequired?: boolean;
};

/** One balance period's share of a request split across the boundary. */
export type TimeOffRequestPeriodPart = {
  periodStart: string;
  /** Null for an unbounded period. */
  periodEnd: string | null;
  /** What the request takes from this period. */
  amount: number;
  /** What the period has before it: its balance less what waits — for a period not opened yet, its entitlement. */
  available: number;
};
