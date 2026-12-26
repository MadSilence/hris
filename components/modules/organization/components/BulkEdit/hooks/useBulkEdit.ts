"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { PEOPLE_SEARCH_QK } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearch";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import { bulkEditAction } from "@/components/modules/organization/components/BulkEdit/actions/bulkEditAction";
import type { BulkEditRequest, BulkEditResult } from "@/models/bulkEdit";
import {
  isTerminalJobStatus,
  type AssignmentJobStatusDTO,
} from "@/api/modules/assignments/dto/SegmentAssignmentDTO";

export const useBulkEdit = () => {
  const queryClient = useQueryClient();
  return useMutation<BulkEditResult, Error, BulkEditRequest>({
    // Adding an administrator's role asks "confirm it is you" first, then replays.
    mutationFn: async (req) => unwrapAction(await withStepUpAction(() => bulkEditAction(req))),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [PEOPLE_SEARCH_QK] });
    },
  });
};

export const useBulkEditJob = (jobId: string | null) => {
  const { internalApiClient } = useAppDataContext();
  const queryClient = useQueryClient();
  const job = useQuery<AssignmentJobStatusDTO>({
    queryKey: ["BULK_EDIT_JOB", jobId],
    enabled: !!jobId,
    queryFn: () => internalApiClient.get<AssignmentJobStatusDTO>(`/users/bulk-edit/jobs/${jobId}`),
    refetchInterval: (query) => {
      const s = query.state.data?.status;
      return s && isTerminalJobStatus(s) ? false : 1200;
    },
    refetchIntervalInBackground: true,
  });

  // The rows change while the job runs, so the list is read again when it ends, not only when it was submitted.
  const status = job.data?.status;
  useEffect(() => {
    if (status && isTerminalJobStatus(status)) void queryClient.invalidateQueries({ queryKey: [PEOPLE_SEARCH_QK] });
  }, [status, queryClient]);
  return job;
};
