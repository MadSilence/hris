/** The parts a policy's settings are grouped in; a draft remembers which of them are set up. */
export type TimeOffPolicyPart = "NAME" | "DAYS" | "BALANCE" | "REQUESTS" | "CHANGES" | "TIME_AT_WORK" | "APPROVAL";

/** One change of a policy: everything one save touched together. */
export interface TimeOffPolicyHistoryEntryDTO {
  id: string;
  at: string;
  actorUserId: string | null;
  /** As it was then; null when the system did it. */
  actorName: string | null;
  /** The journal's word for it: what a line about turning on or archiving is named by. */
  action: string;
  changes: { part: TimeOffPolicyPart | null; field: string; was: unknown; now: unknown }[];
}

/** Both null while the policy has not changed; the name also when the system did it. */
export interface TimeOffPolicyLastChangeDTO {
  at: string | null;
  byName: string | null;
}
