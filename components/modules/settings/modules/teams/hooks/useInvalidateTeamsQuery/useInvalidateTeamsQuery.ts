import { useQueryClient } from "@tanstack/react-query";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import { TEAMS_QUERY_KEY } from "@/components/modules/settings/modules/teams/utils/teamQueryKeys";

export const useInvalidateTeamsQuery = () => {
  const queryClient = useQueryClient();
  /** Settles when the open lists have the new rows, so a form that waits for it never shows the old ones. */
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [TEAMS_QUERY_KEY] }),
      queryClient.invalidateQueries({ queryKey: [REFERENCE_OPTIONS_QK, "teams"] }),
    ]);
};
