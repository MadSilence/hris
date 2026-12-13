import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { teamQueryKeys } from "@/components/modules/settings/modules/teams/utils/teamQueryKeys";
import { teamsService } from "@/components/modules/settings/modules/teams/services/teamsService/teamsService";

export const useTeamSummary = (includeArchived = false) => {
  return useQuery({
    queryKey: teamQueryKeys.summary(includeArchived),
    queryFn: () => teamsService.summary(includeArchived),
    // Turning "Show archived" on or off keeps the chart drawn while the other set loads.
    placeholderData: keepPreviousData,
  });
};
