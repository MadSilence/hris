"use client";

import { useHoldViewDelete } from "@/components/ui/SavedViews";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  AttendanceEntry,
  AttendanceView,
  AttendanceViewPayload,
} from "@/models/attendance";
import {
  createAttendanceViewAction,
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
import { unwrapAction } from "@/lib/errors/unwrapAction";

/** Logs the same span on every picked day. */
export const useLogAttendance = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<AttendanceEntry[], Error, LogAttendanceInput>({
    mutationFn: async (input) => unwrapAction(await logAttendanceAction(input)),
    onSuccess: () => {
      void invalidate();
    },
  });
};

export const useAmendAttendance = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<AttendanceEntry, Error, AmendAttendanceInput>({
    mutationFn: async (input) => unwrapAction(await amendAttendanceAction(input)),
    onSuccess: () => {
      void invalidate();
    },
  });
};

export const useRemoveAttendance = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<null, Error, RemoveAttendanceInput>({
    mutationFn: async (input) => unwrapAction(await removeAttendanceAction(input)),
    onSuccess: () => {
      void invalidate();
    },
  });
};

export const useAttendanceViewMutations = () => {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.views });

  const create = useMutation<AttendanceView, Error, { name: string; payload: AttendanceViewPayload }>({
    mutationFn: async (input) => unwrapAction(await createAttendanceViewAction(input)),
    onSuccess: () => void invalidate(),
  });
  const update = useMutation<AttendanceView, Error, { id: string; name: string; payload: AttendanceViewPayload }>({
    mutationFn: async (input) => unwrapAction(await updateAttendanceViewAction(input)),
    onSuccess: () => void invalidate(),
  });
  const remove = useHoldViewDelete("ATTENDANCE_VIEW_DELETE", attendanceQueryKeys.views);
  const reorder = useMutation<AttendanceView[], Error, string[]>({
    mutationFn: async (ids) => unwrapAction(await reorderAttendanceViewsAction(ids)),
    onSuccess: (views) => queryClient.setQueryData(attendanceQueryKeys.views, views),
  });
  return { create, update, remove, reorder };
};
