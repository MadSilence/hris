"use client";

import { useMutation } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import {
  cancelWorkScheduleAction,
  changeWorkScheduleAction,
  type CancelWorkScheduleInput,
  type ChangeWorkScheduleInput,
} from "@/components/modules/attendance/actions";
import { AttendanceActionError } from "./useAttendanceEntries";
import { useInvalidateAttendance } from "./useAttendanceQueries";

export const useChangeWorkSchedule = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<void, Error, ChangeWorkScheduleInput>({
    mutationFn: async (input) => {
      const result = await changeWorkScheduleAction(input);
      if (result.status !== ActionStatus.SUCCESS) throw new AttendanceActionError(result);
    },
    onSuccess: () => void invalidate(),
  });
};

export const useCancelWorkSchedule = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<void, Error, CancelWorkScheduleInput>({
    mutationFn: async (input) => {
      const result = await cancelWorkScheduleAction(input);
      if (result.status !== ActionStatus.SUCCESS) throw new AttendanceActionError(result);
    },
    onSuccess: () => void invalidate(),
  });
};
