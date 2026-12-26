import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateTeamsQuery } from "@/components/modules/settings/modules/teams/hooks/useInvalidateTeamsQuery/useInvalidateTeamsQuery";
import {
  updateTeamAction,
  type UpdateTeamActionInput,
} from "@/components/modules/settings/modules/teams/actions/updateTeamAction/updateTeamAction";

export const useUpdateTeam = () => {
  const invalidate = useInvalidateTeamsQuery();

  return useMutation({
    mutationFn: async ({ id, ...payload }: { id: string } & UpdateTeamActionInput) => {
      const result = await updateTeamAction(id, payload);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => invalidate(),
    // A refusal can mean somebody else saved first: what is typed keeps the version it started from, and the next edit
    // starts from the current one.
    onError: () => invalidate(),
  });
};
