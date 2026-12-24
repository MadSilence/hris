import type {
  TimeOffPolicyCountingMode,
  TimeOffPolicyHistoryEntryDTO,
  TimeOffPolicyPeriod,
} from "@/api/modules/timeOff/timeOffPolicies/dto";

/** What a new version of a country's law did to one policy. */
export interface LeaveLawChangeDTO {
  policyId: string;
  leaveTypeId: string;
  policyName: string;
  color: string;
  counting: TimeOffPolicyCountingMode;
  period: TimeOffPolicyPeriod;
  /** Given once rather than every period. */
  once: boolean;
  countryCode: string;
  /** The day the law is in force from. */
  lawFrom: string;
  changes: TimeOffPolicyHistoryEntryDTO["changes"];
  people: number;
  /** How many got days at once, and the most one of them got. */
  peopleGiven: number;
  daysGiven: number;
  givenAlike: boolean;
}
