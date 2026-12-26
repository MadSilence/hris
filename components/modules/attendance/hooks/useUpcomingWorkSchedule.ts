"use client";

import { useMutation } from "@tanstack/react-query";
import {
  cancelWorkScheduleAction,
  changeWorkScheduleAction,
  type CancelWorkScheduleInput,
  type ChangeWorkScheduleInput,
} from "@/components/modules/attendance/actions";
import { useInvalidateAttendance } from "./useAttendanceQueries";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const useChangeWorkSchedule = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<void, Error, ChangeWorkScheduleInput>({
    mutationFn: async (input) => {
      const result = await changeWorkScheduleAction(input);
      unwrapAction(result);
    },
    onSuccess: () => void invalidate(),
  });
};

export const useCancelWorkSchedule = () => {
  const invalidate = useInvalidateAttendance();
  return useMutation<void, Error, CancelWorkScheduleInput>({
    mutationFn: async (input) => {
      const result = await cancelWorkScheduleAction(input);
      unwrapAction(result);
    },
    onSuccess: () => void invalidate(),
  });
};
