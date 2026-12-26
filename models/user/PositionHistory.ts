export type PositionChangeKind =
  | "PROMOTION"
  | "NEW_JOB"
  | "JOB_REMOVED"
  | "NEW_LEVEL"
  | "LEVEL_CLOSED"
  | "NEW_TEAM"
  | "JOINED_TEAM"
  | "LEFT_TEAM"
  | "NEW_DEPARTMENT"
  | "JOINED_DEPARTMENT"
  | "LEFT_DEPARTMENT"
  | "NEW_MANAGER"
  | "MANAGER_REMOVED";

export type PositionField = "JOB" | "LEVEL" | "DEPARTMENT" | "TEAM" | "MANAGER";

/** One field before and after, as names: empty for none, a null name for something deleted since. */
export type PositionFieldChange = { field: PositionField; from: (string | null)[]; to: (string | null)[] };

/** What changed on one day; without a name when nobody's is on record. */
export type PositionChange = {
  on: string;
  kind: PositionChangeKind;
  byUserId: string | null;
  byName: string | null;
  fields: PositionFieldChange[];
};

/** How a person's position changed, newest first, as far as the reader may see its fields. */
export type PositionHistory = {
  startedOn: string | null;
  /** Job, level and department on the first day; empty when that is not known. */
  startValues: string[];
  jobName: string | null;
  jobSince: string | null;
  changes: PositionChange[];
};
