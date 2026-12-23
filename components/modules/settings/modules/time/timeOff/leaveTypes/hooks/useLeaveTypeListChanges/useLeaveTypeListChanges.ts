import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { LeaveType } from "@/models/timeOff";
import { getLeaveTypesQueryKey, TIME_OFF_QUERY_KEY } from "@/components/modules/settings/modules/time/timeOff/utils";
import {
  deleteLeaveTypeAction,
  moveAndArchiveLeaveTypeAction,
  reorderLeaveTypesAction,
} from "@/components/modules/settings/modules/time/timeOff/leaveTypes/actions/leaveTypeListActions";

/** The categories in a new order; the list shows it at once and goes back when it is refused. */
export const useReorderLeaveTypes = () => {
  const client = useQueryClient();
  const key = getLeaveTypesQueryKey();
  return useMutation({
    mutationFn: async (ids: string[]) => unwrapAction(await reorderLeaveTypesAction({ ids })),
    onMutate: async (ids) => {
      await client.cancelQueries({ queryKey: key });
      const before = client.getQueryData<LeaveType[]>(key);
      client.setQueryData<LeaveType[]>(key, (types) =>
        types?.map((type) => (ids.includes(type.id) ? { ...type, position: ids.indexOf(type.id) } : type)));
      return { before };
    },
    onError: (_error, _ids, context) => client.setQueryData(key, context?.before),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  });
};

/** Its policies change category too, so everything of time off is read again. */
export const useMoveAndArchiveLeaveType = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; targetId: string }) => unwrapAction(await moveAndArchiveLeaveTypeAction(input)),
    onSuccess: () => client.invalidateQueries({ queryKey: [TIME_OFF_QUERY_KEY] }),
  });
};

export const useDeleteLeaveType = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string }) => unwrapAction(await deleteLeaveTypeAction(input)),
    onSuccess: () => client.invalidateQueries({ queryKey: [TIME_OFF_QUERY_KEY, "leaveTypes"] }),
  });
};
