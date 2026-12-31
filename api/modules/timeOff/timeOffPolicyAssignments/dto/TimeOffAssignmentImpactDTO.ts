import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffGrantChoice";
import type { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyUnit";

/** What assigning a policy to a set of people would produce: pairs it would accept but could not serve. */
export interface TimeOffAssignmentImpactDTO {
  selected: number;
  /** People whose approval chain resolves to nobody — a MANAGER step and no manager. */
  withoutApprover: AffectedPersonDTO[];
  /** People with no hire date, on a policy that renews on the hire anniversary. */
  withoutHireDate: AffectedPersonDTO[];
  /** Null when no choice is to be made: the period starts with the assignment, or nothing is granted up front. */
  firstPeriod?: TimeOffAssignmentFirstPeriodDTO | null;
  /** Null when nobody has another policy of this type. */
  sameType?: TimeOffAssignmentSameTypeDTO | null;
}

/** People who already have another policy of this type. */
export interface TimeOffAssignmentSameTypeDTO {
  people: number;
  /** Who it is, when it is one. */
  person: AffectedPersonDTO | null;
  policies: string[];
  /** What one person would bring along on the first day, below zero for a debt; null for several, and with no limit. */
  left: number | null;
  /** The new policy's. */
  unit: TimeOffPolicyUnit;
}

/** What each choice gives for the period already running on the day the assignment starts. */
export interface TimeOffAssignmentFirstPeriodDTO {
  /** How many of the selected the choice is about. */
  people: number;
  /** When the next whole period starts; null when it is not one day for everybody. */
  nextPeriod: string | null;
  unit: TimeOffPolicyUnit;
  /** The policy's own setting, taken when nobody chooses. */
  policyChoice: TimeOffGrantChoice;
  /** The least and the most one person would get. */
  grants: { choice: TimeOffGrantChoice; least: number; most: number }[];
}

export interface AffectedPersonDTO {
  userId: string;
  firstName: string | null;
  preferredName: string | null;
  lastName: string | null;
}
