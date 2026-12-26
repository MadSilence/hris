import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import {
  assignmentApplyAction,
  assignmentPreviewAction,
} from "@/components/audience/assignment/actions/assignmentActions";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { AssignmentApplyDTO, AssignmentPreviewDTO, AssignmentRequest } from "@/api/modules/assignments/dto/AssignmentDTO";
import { useInvalidateAssignments } from "./useInvalidateAssignments";

export const useAssignmentPreview = (basePath: string, id: string) =>
  useMutation<AssignmentPreviewDTO, Error, AssignmentRequest>({
    mutationFn: async (payload) => unwrapAction(await assignmentPreviewAction(basePath, id, payload)),
  });

export const useApplyAssignment = (
  basePath: string,
  id: string,
  invalidateKeys: QueryKey[] = [],
) => {
  const queryClient = useQueryClient();
  const refreshAssigned = useInvalidateAssignments();
  return useMutation<AssignmentApplyDTO, Error, AssignmentRequest>({
    // Giving an administrator's role asks "confirm it is you" first, then replays.
    mutationFn: async (payload) => unwrapAction(await withStepUpAction(() => assignmentApplyAction(basePath, id, payload))),
    onSuccess: () =>
      Promise.all([
        refreshAssigned(basePath),
        ...invalidateKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ]),
  });
};
