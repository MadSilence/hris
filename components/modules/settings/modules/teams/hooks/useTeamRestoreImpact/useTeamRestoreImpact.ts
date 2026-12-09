import { useQuery } from "@tanstack/react-query";
import { teamQueryKeys } from "@/components/modules/settings/modules/teams/utils/teamQueryKeys";
import { teamsService } from "@/components/modules/settings/modules/teams/services/teamsService/teamsService";

/**
 * The archived sub-units that could come back with the team. Asked only once Unarchive is pressed and
 * always fresh: not cached, and not refetched on window focus behind an open dialog.
 */
export const useTeamRestoreImpact = (id: string | null) =>
  useQuery({
    queryKey: teamQueryKeys.restoreImpact(id),
    queryFn: () => teamsService.restoreImpact(id as string),
    enabled: id !== null,
    staleTime: 0,
    gcTime: 0,
    retry: 1,
    refetchOnWindowFocus: false,
  });
