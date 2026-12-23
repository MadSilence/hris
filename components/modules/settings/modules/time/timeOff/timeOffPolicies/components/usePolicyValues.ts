"use client";

import { useMemo } from "react";
import { useTimeOffPolicyAccrual } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAccrual/hooks/useTimeOffPolicyAccrual";
import { useTimeOffPolicyEditRules } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyEditRules/hooks/useTimeOffPolicyEditRules";
import { useTimeOffPolicyEligibility } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyEligibility/hooks/useTimeOffPolicyEligibility";
import { useTimeOffPolicyRequestRules } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyRequestRules/hooks/useTimeOffPolicyRequestRules";
import { useTimeOffPolicyTenureRules } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyTenureRules/hooks/useTimeOffPolicyTenureRules";
import { useTimeOffPolicy } from "../hooks/useTimeOffPolicy";
import { policyToWizardValues } from "./wizard";

/** A policy with every part of its settings, as the policy window holds them. */
export const usePolicyValues = (policyId: string) => {
  const policy = useTimeOffPolicy({ policyId });
  const requestRules = useTimeOffPolicyRequestRules(policyId);
  const editRules = useTimeOffPolicyEditRules(policyId);
  const eligibility = useTimeOffPolicyEligibility(policyId);
  const accrual = useTimeOffPolicyAccrual(policyId);
  const tenureRules = useTimeOffPolicyTenureRules(policyId);

  const sections = useMemo((): Required<Parameters<typeof policyToWizardValues>> | null =>
    policy.data && requestRules.data && editRules.data && eligibility.data && accrual.data && tenureRules.data
      ? [policy.data, requestRules.data, editRules.data, eligibility.data, accrual.data, tenureRules.data]
      : null,
  [policy.data, requestRules.data, editRules.data, eligibility.data, accrual.data, tenureRules.data]);
  const values = useMemo(() => (sections ? policyToWizardValues(...sections) : null), [sections]);
  const failed = [policy, requestRules, editRules, eligibility, accrual, tenureRules].filter((one) => one.error && !one.data);

  return {
    policy: policy.data,
    /** Null until all of it is here. */
    sections,
    values,
    error: failed[0]?.error ?? null,
    retry: () => failed.forEach((one) => void one.refetch()),
  };
};
