import { useQuery } from "@tanstack/react-query";
import { teamQueryKeys } from "@/lib/queryKeys/teams";
import { teamsService } from "./teamsService";

/** Everyone the reader may see, with the teams each is in. */
export const useTeamPeople = (enabled = true) => {
  return useQuery({
    queryKey: teamQueryKeys.people(),
    queryFn: () => teamsService.people(),
    enabled,
    staleTime: 60_000,
  });
};
