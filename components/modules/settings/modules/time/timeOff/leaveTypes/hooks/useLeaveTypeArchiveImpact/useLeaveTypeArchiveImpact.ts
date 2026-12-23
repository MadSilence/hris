import { useQuery } from "@tanstack/react-query";
import { getLeaveTypeArchiveImpactQueryKey } from "@/components/modules/settings/modules/time/timeOff/utils";
import { leaveTypesService } from "@/components/modules/settings/modules/time/timeOff/leaveTypes/services/leaveTypesService";

/** Asked each time the archive dialog opens: somebody may have filed leave since the last time. */
export const useLeaveTypeArchiveImpact = (leaveTypeId: string | null, movingTo: string | null = null) =>
  useQuery({
    queryKey: getLeaveTypeArchiveImpactQueryKey(leaveTypeId ?? "", movingTo),
    queryFn: () => leaveTypesService.archiveImpact(leaveTypeId as string, movingTo),
    enabled: Boolean(leaveTypeId),
    staleTime: 0,
    placeholderData: (before) => before,
  });
