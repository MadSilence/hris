import type { SaveTimeOffPolicyRequest } from "./SaveTimeOffPolicyRequest";

/** A whole edited policy that is not live yet. */
export interface TimeOffPolicyPlannedChange {
  /** Null for one kept back until somebody saves it. */
  startsOn: string | null;
  /** Null when whoever planned it is no longer in the company. */
  plannedByName: string | null;
  change: SaveTimeOffPolicyRequest;
}

export interface TimeOffPolicyPlannedChangeDTO {
  planned: TimeOffPolicyPlannedChange | null;
}
