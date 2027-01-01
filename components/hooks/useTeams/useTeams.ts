import { useQuery } from "@tanstack/react-query";
import { teamsService } from "./teamsService";
import { teamQueryKeys } from "@/lib/queryKeys/teams";

/** Every team, archived ones too: the list shows them apart. */
export const useTeams = () =>
  useQuery({ queryKey: teamQueryKeys.list(), queryFn: () => teamsService.list(true) });
