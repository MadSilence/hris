import { useQuery } from "@tanstack/react-query";
import { teamQueryKeys } from "@/components/modules/settings/modules/teams/utils/teamQueryKeys";
import { teamsService } from "@/components/modules/settings/modules/teams/services/teamsService/teamsService";

/** Everyone the reader may see, with the teams each is in. */
export const useTeamPeople = (enabled = true) => {
  return useQuery({
    queryKey: teamQueryKeys.people(),
    queryFn: () => teamsService.people(),
    enabled,
    staleTime: 60_000,
  });
};
