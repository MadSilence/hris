import type { SaveTimeOffPolicyRequest, TimeOffPolicyPart } from "@/api/modules/timeOff/timeOffPolicies/dto";
import {
  buildAccrualRequest,
  buildEditRulesRequest,
  buildEligibilityRequest,
  buildRequestRulesRequest,
  buildTenureRulesRequest,
  buildUpdatePolicyRequest,
  POLICY_STEPS,
  type PolicyWizardValues,
  type WizardStepId,
} from "./wizard";
import type { SentencePart } from "./wizard/usePolicySentences";

const PART_OF_STEP: Record<SentencePart, TimeOffPolicyPart> = {
  name: "NAME",
  days: "DAYS",
  balance: "BALANCE",
  requests: "REQUESTS",
  changes: "CHANGES",
  timeAtWork: "TIME_AT_WORK",
};
const STEPS = POLICY_STEPS.filter((step): step is SentencePart => step !== "check");

/** The steps a draft was saved with, as the server keeps them. */
export const partsOf = (steps: readonly WizardStepId[]): TimeOffPolicyPart[] =>
  STEPS.filter((step) => steps.includes(step)).map((step) => PART_OF_STEP[step]);

/** What a draft still lacks. One that never said which parts it has was made whole. */
export const stepsNotSetUp = (parts: readonly string[] | undefined): SentencePart[] =>
  parts?.length ? STEPS.filter((step) => !parts.includes(PART_OF_STEP[step])) : [];

export const STEP_COUNT = STEPS.length;

/** Every part the window holds, as one body; who approves has a tab of its own. */
export const policyRequestOf = (values: PolicyWizardValues): SaveTimeOffPolicyRequest => ({
  policy: buildUpdatePolicyRequest(values),
  requestRules: buildRequestRulesRequest(values),
  editRules: buildEditRulesRequest(values),
  eligibility: buildEligibilityRequest(values),
  accrual: buildAccrualRequest(values),
  tenureRules: buildTenureRulesRequest(values),
  // The version the window was filled from: a colleague's save since then is refused, not overwritten.
  version: values.version,
});
