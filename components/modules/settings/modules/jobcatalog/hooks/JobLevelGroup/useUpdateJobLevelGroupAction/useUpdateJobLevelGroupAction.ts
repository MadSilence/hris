import { useMutation } from "@tanstack/react-query";
import type { UpdateJobLevelGroupActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/JobLevelGroup/updateJobLevelGroupAction";
import { updateJobLevelGroupAction } from "@/components/modules/settings/modules/jobcatalog/actions/JobLevelGroup/updateJobLevelGroupAction";
import { useInvalidateJobLevelGroupsQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobLevelGroup/useJobLevelGroups";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Grades are read as part of their track, so invalidate that query — and the job catalogue, whose Level column shows them. */
export const useUpdateJobLevelGroupAction = () => {
  const invalidateGroups = useInvalidateJobLevelGroupsQuery();
  const invalidateFamilies = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: UpdateJobLevelGroupActionInput) => updateJobLevelGroupAction(payload),
    onSuccess: () => {
      invalidateGroups();
      invalidateFamilies();
    },
  });
};
