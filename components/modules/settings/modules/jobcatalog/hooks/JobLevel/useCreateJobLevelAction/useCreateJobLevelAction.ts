import { useMutation } from "@tanstack/react-query";
import type { CreateJobLevelActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/JobLevel/createJobLevelAction";
import { createJobLevelAction } from "@/components/modules/settings/modules/jobcatalog/actions/JobLevel/createJobLevelAction";
import { useInvalidateJobLevelGroupsQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobLevelGroup/useJobLevelGroups";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Grades are read as part of their track, so invalidate that query — and the job catalogue, whose Level column shows them. */
export const useCreateJobLevelAction = () => {
  const invalidateGroups = useInvalidateJobLevelGroupsQuery();
  const invalidateFamilies = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: CreateJobLevelActionInput) => createJobLevelAction(payload),
    onSuccess: () => {
      invalidateGroups();
      invalidateFamilies();
    },
  });
};
