import { useQueryClient } from "@tanstack/react-query";
import { assignmentProvenanceQueryKeys } from "@/components/modules/automations/hooks";
import { PEOPLE_SEARCH_QK } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearch";
import { assignedUsersRootKey } from "./useAssignedUsers";

/**
 * After people are given something or have it taken away by hand. Every list of the same kind is read again, not only the
 * one at hand: giving somebody an office takes them out of the one they had.
 */
export const useInvalidateAssignments = () => {
  const client = useQueryClient();
  return (basePath: string) =>
    Promise.all([
      client.invalidateQueries({ queryKey: assignedUsersRootKey(basePath) }),
      client.invalidateQueries({ queryKey: assignmentProvenanceQueryKeys.historyRoot }),
      client.invalidateQueries({ queryKey: [PEOPLE_SEARCH_QK] }),
    ]);
};
