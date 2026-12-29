import type { TimeOffRuleBreaks } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto/TimeOffRuleBreaks";
import type { TimeOffBrokenRuleDTO } from "./TimeOffBrokenRuleDTO";
import type { TimeOffDayPart } from "./TimeOffDayPart";
import type { TimeOffRequestStatus } from "./TimeOffRequestStatus";
import type { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyUnit";
import { TimeOffPolicyCountingMode } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyCountingMode";

export type TimeOffRequestDurationDTO = {
  amount: number;
  countingMode: TimeOffPolicyCountingMode;
  /** What the amount is in. */
  unit?: `${TimeOffPolicyUnit}` | null;
  /** The picked days that are half-day holidays: each costs half a day. */
  halfDayHolidays?: string[];
  /** The picked days that would have counted but are public holidays: they cost nothing. */
  freeHolidays?: string[];
  /**
   * One entry per balance period the range takes days from — what it takes and what the period has before it. Empty
   * when the range cannot be filed.
   */
  periods?: TimeOffRequestPeriodPartDTO[];
  /** No balance period holds the first day: the request would be refused as it stands. */
  noBalance?: boolean;
  /** When the first day precedes the policy's first day for this person, that day — the refusal names it. */
  appliesFrom?: string | null;
  /** The day the person will be asked to upload a doctor's note, and the day of the leave it is needed from. */
  noteAskedOn?: string | null;
  noteFromDay?: number | null;
  /** Leave of another type gives its days up to this one, and there is nothing to choose. */
  alwaysTakesOver?: boolean;
  /** Pay stops part-way: the first day without it and how many days are paid; null unless the reader may know. */
  unpaidFrom?: string | null;
  paidFirstDays?: number | null;
  /** Time off the person already has on the picked days; empty unless the call says what to do with it. */
  booked?: TimeOffBookedDaysDTO[];
  /** What would be filed once the booked days that stay are out, a request each. */
  filed?: TimeOffFiledSpanDTO[];
  /** What the policy does with a request that breaks a rule. */
  ruleBreaks?: `${TimeOffRuleBreaks}` | null;
  /** The rules of the policy these days go against. */
  brokenRules?: TimeOffBrokenRuleDTO[];
  /** Some of them nobody has agreed to yet: sending needs an "anyway". */
  asksAnyway?: boolean;
  /** The days the amount is made of; their shares add up to it. */
  days?: TimeOffChargedDayDTO[];
};

/** One day's share of the amount, in its unit, and why it is that. */
export type TimeOffChargedDayDTO = {
  date: string;
  charged: number;
  why: "COUNTED" | "PART" | "DAY_OFF" | "HOLIDAY" | "HALF_DAY_HOLIDAY";
  holiday: string | null;
};

export type TimeOffFiledSpanDTO = {
  startDate: string;
  startPart?: `${TimeOffDayPart}` | null;
  endDate: string;
  endPart?: `${TimeOffDayPart}` | null;
  /** The hours of leave taken by the hour. */
  fromHour?: number | null;
  toHour?: number | null;
};

/** The part of an existing request the picked days cover. */
export type TimeOffBookedDaysDTO = TimeOffFiledSpanDTO & {
  policyName: string;
  status: `${TimeOffRequestStatus}`;
  /** What those days cost the existing request, in `unit`. */
  days: number;
  unit?: `${TimeOffPolicyUnit}` | null;
  /** The same type of leave: those days stay as they are whatever is chosen. */
  sameType: boolean;
  /** Hours of a day that leave in days cannot give up: nothing can be filed over them. */
  blocks?: boolean;
};

/** One balance period's share of a request. */
export type TimeOffRequestPeriodPartDTO = {
  /** Null for a period not opened yet. */
  balanceId: string | null;
  periodStart: string;
  /** Null for an unbounded period. */
  periodEnd: string | null;
  /** What the request takes from this period. */
  amount: number;
  /** What the period has before it: its balance less what waits — for a period not opened yet, its entitlement. */
  available: number;
};
