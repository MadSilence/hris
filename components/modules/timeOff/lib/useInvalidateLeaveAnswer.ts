"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/settings/modules/time/timeOff/utils";
import { getWaitingOnMeQueryKey } from "@/components/modules/notifications/utils/notificationsQueryKeys";
import { COMPANY_CALENDAR_ABSENCES_QUERY_KEY } from "@/components/modules/calendar/hooks/useCompanyCalendar";

/**
 * Everything an answer to a leave request changes for the person who gave it — refetched after it is held, after Undo
 * and once applied. The server hides a held answer from its author, so these reads are all it takes.
 */
export const useInvalidateLeaveAnswer = () => {
  const queryClient = useQueryClient();
  return useCallback(
    () =>
      Promise.all([
        // Every request list, the awaiting-me one among them.
        queryClient.invalidateQueries({ queryKey: [TIME_OFF_QUERY_KEY, "requests"] }),
        queryClient.invalidateQueries({ queryKey: [TIME_OFF_QUERY_KEY, "balances"] }),
        queryClient.invalidateQueries({ queryKey: getWaitingOnMeQueryKey() }),
        queryClient.invalidateQueries({ queryKey: [COMPANY_CALENDAR_ABSENCES_QUERY_KEY] }),
      ]),
    [queryClient],
  );
};
