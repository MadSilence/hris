import { useMutation } from "@tanstack/react-query";
import type { CreateJobFamilyActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/JobFamily/createJobFamilyAction";
import { createJobFamilyAction } from "@/components/modules/settings/modules/jobcatalog/actions/JobFamily/createJobFamilyAction";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Every catalogue mutation invalidates the screen's one query: families come back with their jobs, headcounts and archive flags together. */
export const useCreateJobFamilyAction = () => {
  const invalidateJobFamilyQuery = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: CreateJobFamilyActionInput) => createJobFamilyAction(payload),
    onSuccess: () => {
      invalidateJobFamilyQuery();
    },
  });
};
