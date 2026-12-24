import { useMutation } from "@tanstack/react-query";
import type { UnitPlacement } from "@/models/archive";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateTeamsQuery } from "@/components/modules/settings/modules/teams/hooks/useInvalidateTeamsQuery/useInvalidateTeamsQuery";
import { activateTeamAction } from "@/components/modules/settings/modules/teams/actions/activateTeamAction/activateTeamAction";

/** `restoreUnitIds`: the archived sub-units that come back with the team. */
export type ActivateTeamInput = { id: string; restoreUnitIds?: string[]; placement?: UnitPlacement };

export const useActivateTeam = () => {
  const invalidate = useInvalidateTeamsQuery();

  return useMutation({
    mutationFn: async ({ id, restoreUnitIds, placement }: ActivateTeamInput) => {
      const result = await activateTeamAction(id, restoreUnitIds, placement);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => invalidate(),
  });
};
