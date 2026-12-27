import { useQuery } from "@tanstack/react-query";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/settings/modules/time/timeOff/utils";
import { timeOffRequestsService } from "@/components/modules/settings/modules/time/timeOff/timeOffRequests/services/timeOffRequestsService";

/**
 * Who a request against this assignment would go to first — "Goes to …" in the request form. `againstPolicy` asks it of
 * a request that breaks a rule, which somebody answers even where the policy asks nobody.
 */
export const useTimeOffApproverPreview = (assignmentId: string | undefined, againstPolicy = false) =>
  useQuery({
    queryKey: [TIME_OFF_QUERY_KEY, "approvers", assignmentId, againstPolicy],
    queryFn: () => timeOffRequestsService.previewApprovers(assignmentId as string, againstPolicy),
    enabled: Boolean(assignmentId),
  });
