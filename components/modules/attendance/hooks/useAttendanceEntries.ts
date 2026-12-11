"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { ActionResult } from "@/lib/errors/withActionError";
import type {
  AttendanceEntry,
  AttendanceRemindRequest,
  AttendanceRemindResult,
  AttendanceView,
  AttendanceViewPayload,
} from "@/models/attendance";
import {
  createAttendanceViewAction,
  deleteAttendanceViewAction,
  remindAttendanceAction,
  reorderAttendanceViewsAction,
  updateAttendanceViewAction,
  amendAttendanceAction,
  logAttendanceAction,
  removeAttendanceAction,
  type AmendAttendanceInput,
  type LogAttendanceInput,
  type RemoveAttendanceInput,
} from "@/components/modules/attendance/actions";
import { useInvalidateAttendance } from "./useAttendanceQueries";
import { attendanceQueryKeys } from "./attendanceQueryKeys";

/** Thrown with the action's envelope intact, so the form can show the refusal beside its inputs, field-bound ones under their field. */
export class AttendanceActionError extends Error {
  constructor(public readonly result: ActionResult) {
    super(result.errorMessage ?? "The time could not be saved.");
    this.name = "AttendanceActionError";
  }
}

const unwrap = async <T,>(result: ActionResult<T>): Promise<T> => {
  if (result.status !== ActionStatus.SUCCESS) throw new AttendanceActionError(result);
  return result.data as T;
};

/** Logs the same span on every picked day. */
export const useLogAttendance = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<AttendanceEntry[], Error, LogAttendanceInput>({
    mutationFn: async (input) => unwrap(await logAttendanceAction(input)),
    onSuccess: () => {
      void invalidate();
    },
  });
};

export const useAmendAttendance = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<AttendanceEntry, Error, AmendAttendanceInput>({
    mutationFn: async (input) => unwrap(await amendAttendanceAction(input)),
    onSuccess: () => {
      void invalidate();
    },
  });
};

export const useRemoveAttendance = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<null, Error, RemoveAttendanceInput>({
    mutationFn: async (input) => unwrap(await removeAttendanceAction(input)),
    onSuccess: () => {
      void invalidate();
    },
  });
};

/** Remind and Remind all. The grid re-reads, so the rows say "Reminded today". */
export const useRemindAttendance = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<AttendanceRemindResult, Error, AttendanceRemindRequest>({
    mutationFn: async (input) => unwrap(await remindAttendanceAction(input)),
    onSuccess: () => {
      void invalidate();
    },
  });
};

export const useAttendanceViewMutations = () => {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.views });

  const create = useMutation<AttendanceView, Error, { name: string; payload: AttendanceViewPayload }>({
    mutationFn: async (input) => unwrap(await createAttendanceViewAction(input)),
    onSuccess: () => void invalidate(),
  });
  const update = useMutation<AttendanceView, Error, { id: string; name: string; payload: AttendanceViewPayload }>({
    mutationFn: async (input) => unwrap(await updateAttendanceViewAction(input)),
    onSuccess: () => void invalidate(),
  });
  const remove = useMutation<null, Error, string>({
    mutationFn: async (id) => unwrap(await deleteAttendanceViewAction(id)),
    onSuccess: () => void invalidate(),
  });
  const reorder = useMutation<AttendanceView[], Error, string[]>({
    mutationFn: async (ids) => unwrap(await reorderAttendanceViewsAction(ids)),
    onSuccess: (views) => queryClient.setQueryData(attendanceQueryKeys.views, views),
  });
  return { create, update, remove, reorder };
};
