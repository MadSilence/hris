import { useMutation } from "@tanstack/react-query";
import type { ArchiveJobActionInput } from "@/components/modules/settings/modules/jobcatalog/actions/Job/archiveJobAction";
import { archiveJobAction } from "@/components/modules/settings/modules/jobcatalog/actions/Job/archiveJobAction";
import { useInvalidateJobFamilyQuery } from "@/components/modules/settings/modules/jobcatalog/hooks/JobFamily/useJobFamily";

/** Every catalogue mutation invalidates the screen's one query: families come back with their jobs, headcounts and archive flags together. */
export const useArchiveJobAction = () => {
  const invalidateJobFamilyQuery = useInvalidateJobFamilyQuery();

  return useMutation({
    mutationFn: (payload: ArchiveJobActionInput) => archiveJobAction(payload),
    onSuccess: () => {
      invalidateJobFamilyQuery();
    },
  });
};
