/** A rule of the policy a request goes against, with the numbers it was measured by. */
export interface TimeOffBrokenRuleDTO {
  rule: "BALANCE" | "SHORTEST" | "LONGEST" | "PAST" | "PAST_LIMIT" | "NOTICE" | "GAP" | "WAITING_PERIOD";
  /** What the rule says; of the balance how low it may go, zero or below. Absent when the rule has no number. */
  limit?: number | null;
  /** What the request has: the days it needs, the notice it gives. */
  actual?: number | null;
  unit?: "DAYS" | "HOURS" | "MONTHS" | "YEARS" | null;
  /** Of the balance: what is left before this request. */
  available?: number | null;
  /** Of the waiting period: the first day the person may take. */
  date?: string | null;
  /** Of the balance, when the request runs over several periods: the one that is short. */
  periodStart?: string | null;
  periodEnd?: string | null;
}
