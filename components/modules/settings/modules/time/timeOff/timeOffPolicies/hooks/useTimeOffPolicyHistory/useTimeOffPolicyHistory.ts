import { useQuery } from "@tanstack/react-query";
import { getTimeOffPolicyHistoryQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffPoliciesService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/services/timeOffPoliciesService";

export const useTimeOffPolicyHistory = (policyId: string, enabled = true) =>
  useQuery({
    queryKey: getTimeOffPolicyHistoryQueryKey(policyId),
    queryFn: () => timeOffPoliciesService.history(policyId),
    enabled: Boolean(policyId) && enabled,
  });
