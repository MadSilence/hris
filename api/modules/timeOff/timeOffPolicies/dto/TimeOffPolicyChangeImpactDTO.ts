import type { TimeOffGrantChoice } from "./TimeOffGrantChoice";
import type { TimeOffPolicyUnit } from "./TimeOffPolicyUnit";

/** What saving a policy as edited would touch. Nothing happens by itself: the save carries what was chosen. */
export interface TimeOffPolicyChangeImpactDTO {
  /** Waiting requests the edited approval needs nobody else for: they can be approved with the save. */
  completed: TimeOffPolicyChangeImpactItem[];
  /** People who have the policy. */
  people: number;
  /** People a changed number of days reaches; 0 when it does not change. */
  peopleOnPolicy: number;
  /** People a moved renewal date gives a shorter period next; 0 when none. */
  shortPeriods: number;
  /** Requests it touches of people the reader may not see. */
  notShown: number;
  /** The policy moves between days and hours: whose balances and requests turn over with the save; null when it stays. */
  conversion?: { people: number; requests: number } | null;
  /** Waiting requests the edited limit leaves asking for too much, by when a changed number of days counts; empty when the unit changes. */
  nowShort: Partial<Record<TimeOffGrantChoice, number>>;
}

export interface TimeOffPolicyChangeImpactItem {
  requestId: string;
  userId: string;
  personName: string | null;
  startDate: string;
  endDate: string;
  amount: number;
  unit: TimeOffPolicyUnit;
}
