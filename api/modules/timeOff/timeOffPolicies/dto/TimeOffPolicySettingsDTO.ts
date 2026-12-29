import type { TimeOffPolicyAccrualDTO } from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";
import type { TimeOffPolicyEditRulesDTO } from "@/api/modules/timeOff/timeOffPolicyEditRules/dto";
import type { TimeOffPolicyEligibilityDTO } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import type { TimeOffPolicyRequestRulesDTO } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import type { TimeOffPolicyTenureRuleDTO } from "@/api/modules/timeOff/timeOffPolicyTenureRules/dto";
import type { TimeOffPolicyDTO } from "./TimeOffPolicyDTO";

/** A policy with every part of its settings, in the shape a save takes them; who approves is read apart. */
export interface TimeOffPolicySettingsDTO {
  policy: TimeOffPolicyDTO;
  requestRules: TimeOffPolicyRequestRulesDTO;
  editRules: TimeOffPolicyEditRulesDTO;
  eligibility: TimeOffPolicyEligibilityDTO;
  accrual: TimeOffPolicyAccrualDTO;
  tenureRules: { tenureRules: Pick<TimeOffPolicyTenureRuleDTO, "yearsOfService" | "bonusDays">[] };
}
