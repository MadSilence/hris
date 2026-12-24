import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateTeamsQuery } from "@/components/modules/settings/modules/teams/hooks/useInvalidateTeamsQuery/useInvalidateTeamsQuery";
import {
  createTeamAction,
  type CreateTeamActionInput,
} from "@/components/modules/settings/modules/teams/actions/createTeamAction/createTeamAction";

export const useCreateTeam = () => {
  const invalidate = useInvalidateTeamsQuery();

  return useMutation({
    mutationFn: async (payload: CreateTeamActionInput) => {
      const result = await createTeamAction(payload);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => invalidate(),
  });
};
