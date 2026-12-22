import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import type { UnitPlacement } from "@/models/archive";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useInvalidateTeamsQuery } from "@/components/modules/settings/modules/teams/hooks/useInvalidateTeamsQuery/useInvalidateTeamsQuery";
import { activateTeamAction } from "@/components/modules/settings/modules/teams/actions/activateTeamAction/activateTeamAction";

/** `restoreUnitIds`: the archived sub-units that come back with the team. */
export type ActivateTeamInput = { id: string; restoreUnitIds?: string[]; placement?: UnitPlacement };

export const useActivateTeam = () => {
  const t = useTranslations("structure.teams");
  const invalidate = useInvalidateTeamsQuery();

  return useMutation({
    mutationFn: async ({ id, restoreUnitIds, placement }: ActivateTeamInput) => {
      const result = await activateTeamAction(id, restoreUnitIds, placement);
      if (result.status === ActionStatus.ERROR) {
        throw new Error(result.errorMessage ?? t("errors.activate"));
      }
      return result;
    },
    onSuccess: () => invalidate(),
  });
};
