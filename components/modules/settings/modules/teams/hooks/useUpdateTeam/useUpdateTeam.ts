import {
  updateTeamAction,
  type UpdateTeamActionInput,
} from "@/components/modules/settings/modules/teams/actions/updateTeamAction/updateTeamAction";
import { useInvalidateAssignments } from "@/components/audience/assignment/hooks/useInvalidateAssignments";
import { useUnitMutation } from "@/components/modules/settings/shared/unitLifecycle";

/** After a refusal what is typed keeps the version it started from, and the next edit starts from the current one. */
export const useUpdateTeam = () => {
  const refreshAssigned = useInvalidateAssignments();
  return useUnitMutation("teams", {
    send: async ({ id, ...payload }: { id: string } & UpdateTeamActionInput) => {
      const result = await updateTeamAction(id, payload);
      // Whoever is named the lead joins the team.
      if (payload.leadId) void refreshAssigned("/teams");
      return result;
    },
    rereadOnRefusal: true,
  });
};
