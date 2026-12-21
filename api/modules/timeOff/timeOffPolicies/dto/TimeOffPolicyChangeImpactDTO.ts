import type { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestStatus";

/** What saving a policy as edited would touch. Nothing happens by itself: the save carries what was chosen. */
export interface TimeOffPolicyChangeImpactDTO {
  requests: TimeOffPolicyChangeImpactItem[];
  /** People the changed quota reaches; 0 when it does not change. */
  peopleOnPolicy: number;
  /** People a moved renewal date gives a shorter period next; 0 when none. */
  shortPeriods: number;
  /** Requests it touches of people the reader may not see. */
  notShown: number;
  /** The policy moves between days and hours: whose balances and requests turn over with the save; null when it stays. */
  conversion?: { people: number; requests: number } | null;
}

export interface TimeOffPolicyChangeImpactItem {
  requestId: string;
  userId: string;
  personName: string | null;
  startDate: string;
  endDate: string;
  status: TimeOffRequestStatus;
  underWay: boolean;
  amountNow: number;
  /** Its days under the new settings; null when they stay. */
  amountThen: number | null;
  /** The new chain needs nobody else: it can be approved with the save. */
  wouldFinish: boolean;
  /** Days a new blackout or coverage cap refuses. */
  blockedDays: string[];
}
