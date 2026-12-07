/** Why a person's position changed. Mirrors the backend's `UserJobChangeReason`. */
export type PositionChangeReason =
  | "ASSIGNED"
  | "UNASSIGNED"
  | "BULK"
  | "IMPORTED"
  | "HIRED"
  | "PROMOTION"
  | "JOB_ARCHIVED"
  | "JOB_DELETED"
  | "FAMILY_ARCHIVED"
  | "FAMILY_DELETED";

/**
 * One step of a person's position timeline: from `changedAt` (a calendar date) on, they held `jobName` — or no
 * position, when it is null. The names are as written then, not a lookup in today's catalogue.
 */
export type PositionHistoryEntry = {
  id: string;
  changedAt: string;
  jobName: string | null;
  previousJobName: string | null;
  reason: PositionChangeReason;
};
