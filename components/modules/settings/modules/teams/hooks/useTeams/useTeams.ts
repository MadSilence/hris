import { useQuery } from "@tanstack/react-query";
import { teamsService } from "@/components/modules/settings/modules/teams/services/teamsService/teamsService";
import { teamQueryKeys } from "@/components/modules/settings/modules/teams/utils/teamQueryKeys";

/** Every team, archived ones too: the list shows them apart. */
export const useTeams = () =>
  useQuery({ queryKey: teamQueryKeys.list(), queryFn: () => teamsService.list(true) });
