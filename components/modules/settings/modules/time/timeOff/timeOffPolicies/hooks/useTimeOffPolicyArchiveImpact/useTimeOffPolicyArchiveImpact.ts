import { useQuery } from "@tanstack/react-query";
import { getTimeOffPolicyArchiveImpactQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffPoliciesService } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/services/timeOffPoliciesService";

/** Asked each time the archive dialog opens: somebody may have filed leave since the last time. */
export const useTimeOffPolicyArchiveImpact = (policyId: string | null) =>
  useQuery({
    queryKey: getTimeOffPolicyArchiveImpactQueryKey(policyId ?? ""),
    queryFn: () => timeOffPoliciesService.archiveImpact(policyId as string),
    enabled: Boolean(policyId),
    staleTime: 0,
  });
