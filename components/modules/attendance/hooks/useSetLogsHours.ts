"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { setLogsHoursAction, type SetLogsHoursInput } from "@/components/modules/attendance/actions";
import { mutate } from "swr";
import { USER_SETTINGS_QK } from "@/components/modules/firstRun/hooks";
import { AttendanceActionError } from "./useAttendanceEntries";
import { attendanceQueryKeys } from "./attendanceQueryKeys";

/**
 * Turns a person's Attendance off or on. The tab, the widget and the menu item follow the profile's capabilities and
 * the reader's settings, so those are read again too.
 */
export const useSetLogsHours = () => {
  const queryClient = useQueryClient();

  return useMutation<null, Error, SetLogsHoursInput>({
    mutationFn: async (input) => {
      const result = await setLogsHoursAction(input);
      if (result.status !== ActionStatus.SUCCESS) throw new AttendanceActionError(result);
      return null;
    },
    onSuccess: async (_data, input) => {
      // The person first: once the tab knows it is gone it stops reading, so the reads below are not refused under it.
      // The profile's tab row reads the person from SWR's cache, keyed as `useUser` keys it.
      await mutate(`/api/users/${input.userId}`);
      void queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.root });
      void queryClient.invalidateQueries({ queryKey: USER_SETTINGS_QK });
    },
  });
};
