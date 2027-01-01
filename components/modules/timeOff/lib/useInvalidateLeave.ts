"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { timeOffDecisionsRoot } from "@/components/modules/timeOff/lib/requestQuery";
import { TIME_OFF_QUERY_KEY } from "@/components/modules/timeOff/utils";
import { getWaitingOnMeQueryKey } from "@/lib/notificationsQueryKeys";
import {
  COMPANY_CALENDAR_ABSENCES_QUERY_KEY,
  COMPANY_CALENDAR_GROUPS_QUERY_KEY,
  COMPANY_CALENDAR_PEOPLE_QUERY_KEY,
  COMPANY_CALENDAR_VIEW_COUNT_QUERY_KEY,
} from "@/components/modules/calendar/hooks/useCompanyCalendar";
import { WHOS_OUT_QUERY_KEY } from "@/components/modules/home/hooks/whosOutQueryKey";
import { PERSON_ABSENCE_SUMMARY_QUERY_KEY } from "@/components/modules/organization/modules/profile/hooks/usePersonAbsenceSummary";

/**
 * Everything that shows leave, read again after a request is filed, changed, answered or cancelled. An answer held with
 * Undo calls it when held, after Undo and once applied: the server hides a held answer from its author, so these reads
 * are all it takes.
 */
export const useInvalidateLeave = () => {
  const queryClient = useQueryClient();
  return useCallback(
    () =>
      Promise.all(
        [
          // Every request list, the awaiting-me one among them.
          [TIME_OFF_QUERY_KEY, "requests"],
          [TIME_OFF_QUERY_KEY, "balances"],
          // What each open request says: its dates, its version, the rules it breaks.
          timeOffDecisionsRoot,
          getWaitingOnMeQueryKey(),
          // The board's bars, how many are off that day and who they are, and how many of each group.
          [COMPANY_CALENDAR_ABSENCES_QUERY_KEY],
          [COMPANY_CALENDAR_VIEW_COUNT_QUERY_KEY, "off"],
          [COMPANY_CALENDAR_PEOPLE_QUERY_KEY],
          [COMPANY_CALENDAR_GROUPS_QUERY_KEY],
          WHOS_OUT_QUERY_KEY,
          [PERSON_ABSENCE_SUMMARY_QUERY_KEY],
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
    [queryClient],
  );
};
