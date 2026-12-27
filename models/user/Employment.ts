/** Why an employment began, as the New employment window offers it, in the menu's order and groups. */
export const EMPLOYMENT_REASON_GROUPS = [
  ["PROMOTION", "CHANGE_OF_JOB", "MOVE_TEAM"],
  ["CHANGE_OF_HOURS", "CHANGE_OF_CONTRACT", "MOVE_LOCATION", "MOVE_LEGAL_ENTITY"],
  ["BACK_FROM_LEAVE", "RESTRUCTURING"],
  ["OTHER"],
] as const;

export type PickableEmploymentReason = (typeof EMPLOYMENT_REASON_GROUPS)[number][number];

/** A re-hire writes its own reason; nobody picks it. */
export type EmploymentChangeReason = PickableEmploymentReason | "REHIRED";

export const EMPLOYMENT_REASONS: readonly PickableEmploymentReason[] = EMPLOYMENT_REASON_GROUPS.flat();

/** How a leaving is typed: the window's segmented choice and the Earlier line's ending. */
export const LEAVING_TYPES = ["VOLUNTARY", "INVOLUNTARY", "END_OF_CONTRACT"] as const;
export type LeavingType = (typeof LEAVING_TYPES)[number];

/** An earlier employment of a person, as it stood when it ended. Names are as they were then. */
export type Employment = {
  id: string;
  startedOn: string | null;
  endedOn: string | null;
  employmentType: string | null;
  /** Why it began; null for the first hire. */
  changeReason: EmploymentChangeReason | null;
  /** `NEW_EMPLOYMENT` or `LEAVING`. */
  endedBy: "NEW_EMPLOYMENT" | "LEAVING" | null;
  /**
   * How it ended in one word: the next employment's reason after a new one (null when none was picked), the leaving's
   * type after a leaving. Empty for a reader who may not see the person's termination date.
   */
  endReason: string | null;
  terminationReason: string | null;
  terminationNote: string | null;
  rehireEligible: boolean | null;
  noticeGivenOn: string | null;
  jobName: string | null;
  levelName: string | null;
  legalEntityName: string | null;
  officeName: string | null;
  departmentName: string | null;
  teamNames: string[];
  managerName: string | null;
  archivedAt: string;
};

type Ref = { id: string; name: string };

/** A planned employment, as its window shows it: the ids to edit with and the names to show. */
export type PlannedEmployment = {
  id: string;
  startDate: string;
  reason: PickableEmploymentReason | null;
  job: Ref | null;
  level: Ref | null;
  department: Ref | null;
  teams: Ref[];
  office: Ref | null;
  legalEntity: Ref | null;
  manager: Ref | null;
  employmentType: string | null;
  probationEnd: string | null;
  contractEnd: string | null;
  version: number | null;
};

/** The Employment card's head: since when, why, ended or not, how many earlier, and the planned strip. */
export type CurrentEmployment = {
  startedOn: string | null;
  changeReason: EmploymentChangeReason | null;
  /** The last day has passed. Null for a reader who may not see the termination date. */
  ended: boolean | null;
  earlier: number;
  /** Only for a reader who may plan one; null when there is none. */
  planned: PlannedEmployment | null;
  /** Re-hired, and the first day has not come: it can still be canceled. */
  rehireAhead: boolean;
  /** The position changed since the person joined: there is a history to open. */
  positionChanged: boolean;
};

/**
 * The New employment window and a planned one's: the whole employment as it will stand. An empty field is "not set".
 * A start date today or earlier takes effect now; a later one is planned.
 */
export type EmploymentPayload = {
  startDate: string;
  reason: PickableEmploymentReason | null;
  jobId: string | null;
  departmentId: string | null;
  teamIds: string[];
  officeId: string | null;
  legalEntityId: string | null;
  managerId: string | null;
  employmentType: string | null;
  probationEnd: string | null;
  contractEnd: string | null;
};

/** A planned employment saved again: `version` is the one it was opened with, so a stale window is refused. */
export type PlannedEmploymentPayload = EmploymentPayload & { version: number | null };

/** The new employment a re-hire starts. Only the start date is required; null is "not set". */
export type RehirePayload = {
  startDate: string;
  probationEnd: string | null;
  contractEnd: string | null;
  employmentType: string | null;
  legalEntityId: string | null;
  jobId: string | null;
  departmentId: string | null;
  teamIds: string[];
  officeId: string | null;
  managerId: string | null;
  /** Months of the earlier service that count towards long service days. */
  earlierServiceMonths: number;
};

/** What somebody worked here before, in whole months; none, or no policy with long service days, is zero. */
export type EarlierService = { months: number; from: string | null; to: string | null };

/** What canceling a re-hire takes from the person: names of the roles and policies given since. */
export type RehireCancelPreview = { roles: string[]; policies: string[] };

export type LeaveDates = { startDate: string; endDate: string };
