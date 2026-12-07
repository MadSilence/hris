import { useMutation } from "@tanstack/react-query";
import type { ReorderJobLevelsActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/JobLevelGroup/reorderJobLevelsAction";
import { reorderJobLevelsAction } from "@/components/modules/settings/modules/jobcatalog/actions/JobLevelGroup/reorderJobLevelsAction";
import { useInvalidateJobLevelGroupsQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobLevelGroup/useJobLevelGroups";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Grades are read as part of their track, so invalidate that query — and the job catalogue, whose Level column shows them. */
export const useReorderJobLevelsAction = () => {
  const invalidateGroups = useInvalidateJobLevelGroupsQuery();
  const invalidateFamilies = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: ReorderJobLevelsActionInput) => reorderJobLevelsAction(payload),
    onSuccess: () => {
      invalidateGroups();
      invalidateFamilies();
    },
  });
};
