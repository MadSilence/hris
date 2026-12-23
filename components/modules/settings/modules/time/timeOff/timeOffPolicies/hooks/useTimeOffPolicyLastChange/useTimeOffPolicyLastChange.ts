import { useQuery } from "@tanstack/react-query";
import { getTimeOffPolicyLastChangeQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffPoliciesService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/services/timeOffPoliciesService";

export const useTimeOffPolicyLastChange = (policyId: string) =>
  useQuery({
    queryKey: getTimeOffPolicyLastChangeQueryKey(policyId),
    queryFn: () => timeOffPoliciesService.lastChange(policyId),
    enabled: Boolean(policyId),
  });
