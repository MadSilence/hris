import {
  updateTeamAction,
  type UpdateTeamActionInput,
} from "@/components/modules/settings/modules/teams/actions/updateTeamAction/updateTeamAction";
import { useUnitMutation } from "@/components/modules/settings/shared/unitLifecycle";

/** After a refusal what is typed keeps the version it started from, and the next edit starts from the current one. */
export const useUpdateTeam = () =>
  useUnitMutation("teams", {
    send: ({ id, ...payload }: { id: string } & UpdateTeamActionInput) => updateTeamAction(id, payload),
    rereadOnRefusal: true,
  });
