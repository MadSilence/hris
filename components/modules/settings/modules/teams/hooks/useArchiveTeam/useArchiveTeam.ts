import { useMutation } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useInvalidateTeamsQuery } from "@/components/modules/settings/modules/teams/hooks/useInvalidateTeamsQuery/useInvalidateTeamsQuery";
import { archiveTeamAction } from "@/components/modules/settings/modules/teams/actions/archiveTeamAction/archiveTeamAction";

export const useArchiveTeam = () => {
  const invalidate = useInvalidateTeamsQuery();

  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const result = await archiveTeamAction(id);
      unwrapAction(result);
      return result;
    },
    onSuccess: () => invalidate(),
  });
};
