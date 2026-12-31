import { useQuery } from "@tanstack/react-query";
import { getTimeOffPolicyHistoryQueryKey } from "@/components/modules/timeOff/utils";
import { timeOffPoliciesService } from "@/components/modules/timeOff/data/services/timeOffPoliciesService";

export const useTimeOffPolicyHistory = (policyId: string, enabled = true) =>
  useQuery({
    queryKey: getTimeOffPolicyHistoryQueryKey(policyId),
    queryFn: () => timeOffPoliciesService.history(policyId),
    enabled: Boolean(policyId) && enabled,
  });
