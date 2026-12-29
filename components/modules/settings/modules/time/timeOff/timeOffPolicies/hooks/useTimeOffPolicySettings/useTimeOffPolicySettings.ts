import { useQuery } from "@tanstack/react-query";
import {
  assertTimeOffId,
  getTimeOffPolicySettingsQueryKey,
} from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffPoliciesService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/services/timeOffPoliciesService";

/** A policy with every part of its settings but who approves. */
export const useTimeOffPolicySettings = (policyId: string) =>
  useQuery({
    queryKey: getTimeOffPolicySettingsQueryKey(policyId),
    queryFn: () => {
      assertTimeOffId(policyId, "policyId");
      return timeOffPoliciesService.settings(policyId);
    },
    enabled: Boolean(policyId && policyId !== "undefined"),
  });
