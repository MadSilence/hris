"use client";

import { useHoldViewDelete, useReorderViews } from "@/components/ui/SavedViews";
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
  type AmendAttendanceInput,
  type LogAttendanceInput,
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
    // A refusal too: somebody else changed the time, and opening it again has to show theirs.
    onSettled: () => {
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
  const reorder = useReorderViews<AttendanceView>(attendanceQueryKeys.views, (ids) => reorderAttendanceViewsAction(ids).then(unwrapAction));
  return { create, update, remove, reorder };
};
