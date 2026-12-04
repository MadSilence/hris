import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { PEOPLE_SEARCH_QK } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearch";
import { ActionStatus } from "@/components/models/ActionStatus";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import {
  assignmentApplyAction,
  assignmentJobStatusAction,
  assignmentPreviewAction,
  assignmentRulesAction,
  assignmentSegmentApplyAction,
  assignmentSegmentPreviewAction,
  type AssignmentActionResult,
} from "@/components/audience/assignment/actions/assignmentActions";
import type {
  AssignmentApplyDTO,
  AssignmentPreviewDTO,
  AssignmentRequest,
  AssignmentRuleDTO,
  SpringPage,
} from "@/api/modules/assignments/dto/AssignmentDTO";
import {
  isTerminalJobStatus,
  type AssignmentJobStatusDTO,
  type SegmentApplyRequest,
  type SegmentApplyResponse,
  type SegmentPreviewRequest,
  type SegmentPreviewResponse,
} from "@/api/modules/assignments/dto/SegmentAssignmentDTO";

const assignmentKeys = {
  job: (basePath: string, id: string, jobId: string) =>
    ["assignment", basePath, id, "job", jobId] as const,
  rules: (basePath: string, id: string, page: number) =>
    ["assignment", basePath, id, "rules", page] as const,
};

const unwrap = <T>(result: AssignmentActionResult<T>): T => {
  if (result.status === ActionStatus.ERROR || result.data === undefined) {
    throw new Error(result.errorMessage ?? "Assignment request failed");
  }
  return result.data;
};

export const useAssignmentPreview = (basePath: string, id: string) =>
  useMutation<AssignmentPreviewDTO, Error, AssignmentRequest>({
    mutationFn: async (payload) => unwrap(await assignmentPreviewAction(basePath, id, payload)),
  });

export const useApplyAssignment = (
  basePath: string,
  id: string,
  invalidateKeys: QueryKey[] = [],
) => {
  const queryClient = useQueryClient();
  return useMutation<AssignmentApplyDTO, Error, AssignmentRequest>({
    // Giving an administrator's role asks "confirm it is you" first (MFA_DESIGN.md § 3.5), then replays.
    mutationFn: async (payload) => unwrap(await withStepUpAction(() => assignmentApplyAction(basePath, id, payload))),
    onSuccess: async () => {
      for (const key of invalidateKeys) {
        await queryClient.invalidateQueries({ queryKey: key });
      }
      await queryClient.invalidateQueries({ queryKey: [PEOPLE_SEARCH_QK] });
    },
  });
};

export const useSegmentPreview = (basePath: string, id: string) =>
  useMutation<SegmentPreviewResponse, Error, SegmentPreviewRequest>({
    mutationFn: async (payload) => unwrap(await assignmentSegmentPreviewAction(basePath, id, payload)),
  });

export const useApplySegment = (basePath: string, id: string) =>
  useMutation<SegmentApplyResponse, Error, SegmentApplyRequest>({
    mutationFn: async (payload) => unwrap(await withStepUpAction(() => assignmentSegmentApplyAction(basePath, id, payload))),
  });

export const useAssignmentJob = (basePath: string, id: string, jobId: string | null) =>
  useQuery<AssignmentJobStatusDTO>({
    queryKey: assignmentKeys.job(basePath, id, jobId ?? ""),
    enabled: Boolean(jobId),
    queryFn: async () => unwrap(await assignmentJobStatusAction(basePath, id, jobId as string)),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status && isTerminalJobStatus(status)) return false;
      /* A poll that cannot answer is not a job still running. Assigning a role to an audience that
         includes you rotates your own `perm_hash`, so the next poll answers 401 and every one after
         it — the dialog used to sit on "Adding people… 2 of 51" for as long as it was left open,
         while the work had in fact finished on the server. */
      if (query.state.status === "error") return false;
      return 1500;
    },
    // The dialog says it finishes on its own; it has to, in a background tab too (SWEEP Q6).
    refetchIntervalInBackground: true,
  });

export const useAssignmentRules = (basePath: string, id: string, page = 0, size = 20) =>
  useQuery<SpringPage<AssignmentRuleDTO>>({
    queryKey: assignmentKeys.rules(basePath, id, page),
    queryFn: async () => unwrap(await assignmentRulesAction(basePath, id, page, size)),
  });
