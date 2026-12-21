import type { TimeOffGrantChoice } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffGrantChoice";
import type { UpdateTimeOffPolicyRequest } from "./UpdateTimeOffPolicyRequest";
import type { UpdateTimeOffPolicyRequestRulesRequest } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import type { UpdateTimeOffPolicyEditRulesRequest } from "@/api/modules/timeOff/timeOffPolicyEditRules/dto";
import type { UpdateTimeOffPolicyEligibilityRequest } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import type { UpdateTimeOffPolicyAccrualRequest } from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";
import type { UpdateTimeOffPolicyRestrictionsRequest } from "@/api/modules/timeOff/timeOffPolicyRestrictions/dto";
import type { UpdateTimeOffPolicyTenureRulesRequest } from "@/api/modules/timeOff/timeOffPolicyTenureRules/dto";
import type { UpdateTimeOffPolicyApprovalSettingsRequest } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";

/** A whole policy in one transaction, so a refusal never leaves it half-written. An omitted section stays as it is. */
export interface SaveTimeOffPolicyRequest {
  policy: UpdateTimeOffPolicyRequest;
  requestRules?: UpdateTimeOffPolicyRequestRulesRequest;
  editRules?: UpdateTimeOffPolicyEditRulesRequest;
  eligibility?: UpdateTimeOffPolicyEligibilityRequest;
  accrual?: UpdateTimeOffPolicyAccrualRequest;
  /** Blackouts and coverage caps together. */
  restrictions?: UpdateTimeOffPolicyRestrictionsRequest;
  tenureRules?: UpdateTimeOffPolicyTenureRulesRequest;
  approval?: UpdateTimeOffPolicyApprovalSettingsRequest;
  /** The policy's version the editor was opened with; a stale one is refused with E00409. */
  version?: number;
  /** A changed upfront quota: what people get for the period already running. Absent is nothing until the next one. */
  quotaChange?: TimeOffGrantChoice;
  /** A moved renewal date: what the short period before it gives. Absent is its share. */
  renewalChange?: TimeOffGrantChoice;
  /** Filed requests to count again by the new settings; the others keep theirs. */
  recountRequestIds?: string[];
  /** Waiting requests the new chain leaves complete, to approve with this save. */
  approveRequestIds?: string[];
  /** Saved now in place of the change planned for a later day; without it such a save is refused. */
  replacePlannedChange?: boolean;
}
