import type { TimeOffPolicyUnit } from "./TimeOffPolicyUnit";

/** Whom archiving a policy touches, what each of them loses and what stays, before it is done. */
export interface TimeOffPolicyArchiveImpactDTO {
  unit: TimeOffPolicyUnit;
  people: TimeOffPolicyArchiveImpactPerson[];
  /** People it touches whom the reader may not see. */
  notShown: number;
  /** Every unanswered request it cancels, those of people not shown included. */
  waiting: number;
  /** Live flows the archive pauses, by name. */
  automations: string[];
  /** The day of a waiting change of the policy, canceled by the archive; null when none waits. */
  plannedChangeOn: string | null;
}

export interface TimeOffPolicyArchiveImpactPerson {
  userId: string;
  personName: string | null;
  /** What is left of their balance; null on a policy without a limit. */
  left: number | null;
  /** Requests still waiting, which archiving cancels. */
  waiting: number;
  /** Approved time off not over yet, which stays. */
  kept: number;
}
