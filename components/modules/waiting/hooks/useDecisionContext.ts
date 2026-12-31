"use client";

import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { useLeaveRequestContext } from "@/components/modules/timeOff/lib/requestQuery";

/** One request's decision context — who asked, who else is out, what is left after. Shared with the request in full. */
export const useDecisionContext = (requestId: string | null) => useLeaveRequestContext(requestId, { staleTime: 30_000 });

/** The request's policy by its own name; the leave type's name only while the policies load or the policy is gone. */
export const usePolicyName = (context: { request: { policyId: string }; leaveTypeName?: string | null } | undefined) => {
  const policies = useTimeOffPolicies();
  if (!context) return null;
  return (policies.data ?? []).find((p) => p.id === context.request.policyId)?.name ?? context.leaveTypeName ?? null;
};
