import { useQuery } from "@tanstack/react-query";
import { teamQueryKeys } from "@/components/modules/settings/modules/teams/utils/teamQueryKeys";
import { teamsService } from "@/components/modules/settings/modules/teams/services/teamsService/teamsService";

/**
 * What unarchiving the team brings with it. Asked only once Unarchive is pressed and always fresh, so nothing is kept in
 * the cache: the reader decides on what is true now.
 */
export const useTeamRestoreImpact = (id: string | null) =>
  useQuery({
    queryKey: teamQueryKeys.restoreImpact(id),
    queryFn: () => teamsService.restoreImpact(id as string),
    enabled: id !== null,
    staleTime: 0,
    gcTime: 0,
    retry: 1,
  });
