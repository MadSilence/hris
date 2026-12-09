import { useMutation } from "@tanstack/react-query";
import type { CreateJobLevelGroupActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/JobLevelGroup/createJobLevelGroupAction";
import { createJobLevelGroupAction } from "@/components/modules/settings/modules/jobcatalog/actions/JobLevelGroup/createJobLevelGroupAction";
import { useInvalidateJobLevelGroupsQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobLevelGroup/useJobLevelGroups";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Grades are read as part of their track, so invalidate that query — and the job catalogue, whose Level column shows them. */
export const useCreateJobLevelGroupAction = () => {
  const invalidateGroups = useInvalidateJobLevelGroupsQuery();
  const invalidateFamilies = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: CreateJobLevelGroupActionInput) => createJobLevelGroupAction(payload),
    onSuccess: () => {
      invalidateGroups();
      invalidateFamilies();
    },
  });
};
