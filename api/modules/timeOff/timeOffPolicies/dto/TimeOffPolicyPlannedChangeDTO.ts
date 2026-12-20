import type { SaveTimeOffPolicyRequest } from "./SaveTimeOffPolicyRequest";

/** A whole edited policy waiting for its day. */
export interface TimeOffPolicyPlannedChange {
  startsOn: string;
  /** Null when whoever planned it is no longer in the company. */
  plannedByName: string | null;
  change: SaveTimeOffPolicyRequest;
}

export interface TimeOffPolicyPlannedChangeDTO {
  planned: TimeOffPolicyPlannedChange | null;
}
