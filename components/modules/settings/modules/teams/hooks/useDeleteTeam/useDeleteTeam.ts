import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateTeamsQuery } from "@/components/modules/settings/modules/teams/hooks/useInvalidateTeamsQuery/useInvalidateTeamsQuery";
import { deleteTeamAction } from "@/components/modules/settings/modules/teams/actions/deleteTeamAction/deleteTeamAction";

export const useDeleteTeam = () => {
  const invalidate = useInvalidateTeamsQuery();

  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const result = await deleteTeamAction(id);
      unwrapAction(result);
      return result;
    },
    // Not waited for: the page leaves for the list, and read again before that it would say the team is not found.
    onSuccess: () => { void invalidate(); },
  });
};
