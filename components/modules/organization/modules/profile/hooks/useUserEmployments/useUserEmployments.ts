"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSWRConfig } from "swr";
import type { User } from "@/models/user/User";
import type { CurrentEmployment, EarlierService, Employment, LeaveDates, RehireCancelPreview } from "@/models/user/Employment";
import type { PositionHistory } from "@/models/user/PositionHistory";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { attendanceQueryKeys } from "@/components/modules/attendance/hooks";
import { salaryQueryKeys } from "@/components/modules/salary/hooks";
import { assignmentProvenanceQueryKeys } from "@/components/modules/automations/hooks/automationQueryKeys";
import { holidayKeys } from "@/components/modules/publicHolidays/data/keys";
import { personAbsenceSummaryQueryKey } from "@/components/modules/organization/modules/profile/hooks/usePersonAbsenceSummary";
import { userScheduledChangesQueryKey } from "@/components/modules/organization/modules/profile/hooks/useUserScheduledChanges";

export const USER_EMPLOYMENTS_QUERY_KEY = "USER_EMPLOYMENTS";
export const CURRENT_EMPLOYMENT_QUERY_KEY = "CURRENT_EMPLOYMENT";
export const POSITION_HISTORY_QUERY_KEY = "POSITION_HISTORY";

/** A person's earlier employments, newest first. Read when the card lists them. */
export const useUserEmployments = (userId: string, enabled = true) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<Employment[]>({
    queryKey: [USER_EMPLOYMENTS_QUERY_KEY, userId],
    queryFn: () => internalApiClient.get<Employment[]>(`/users/${userId}/employments`),
    enabled: Boolean(userId) && enabled,
  });
};

/** The Employment card's head: since when, ended or not, how many earlier, and the planned employment. */
export const useCurrentEmployment = (userId: string) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<CurrentEmployment>({
    queryKey: [CURRENT_EMPLOYMENT_QUERY_KEY, userId],
    queryFn: () => internalApiClient.get<CurrentEmployment>(`/users/${userId}/employment`),
    enabled: Boolean(userId),
  });
};

/** How much earlier service a re-hire may count. Read when the Re-hire window opens. */
export const useEarlierService = (userId: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<EarlierService>({
    queryKey: ["EARLIER_SERVICE", userId],
    queryFn: () => internalApiClient.get<EarlierService>(`/users/${userId}/rehire/earlier-service`),
    enabled: Boolean(userId) && enabled,
    staleTime: 0,
  });
};

/** What canceling the re-hire takes from the person. Read when its window opens. */
export const useRehireCancelPreview = (userId: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<RehireCancelPreview>({
    queryKey: ["REHIRE_CANCEL_PREVIEW", userId],
    queryFn: () => internalApiClient.get<RehireCancelPreview>(`/users/${userId}/rehire/cancel-preview`),
    enabled: Boolean(userId) && enabled,
    staleTime: 0,
  });
};

/** The time off filed before a start date being typed, when it moves later than the saved one. */
export const useLeaveBefore = (userId: string, savedStart: string | null | undefined, typedStart: string | null | undefined) => {
  const { internalApiClient } = useAppDataContext();
  const later = Boolean(typedStart && savedStart && typedStart > savedStart.slice(0, 10));

  return useQuery<LeaveDates[]>({
    queryKey: ["LEAVE_BEFORE_START", userId, typedStart],
    queryFn: () => internalApiClient.get<LeaveDates[]>(`/users/${userId}/employment/leave-before?startDate=${typedStart}`),
    enabled: Boolean(userId) && later,
  });
};

/** How the person's position changed, newest first. Read when its window opens. */
export const usePositionHistory = (userId: string, enabled: boolean) => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<PositionHistory>({
    queryKey: [POSITION_HISTORY_QUERY_KEY, userId],
    queryFn: () => internalApiClient.get<PositionHistory>(`/users/${userId}/position-history`),
    enabled: Boolean(userId) && enabled,
  });
};

/**
 * After anything that changes a person: the person, whose job and dates the profile draws, the Employment card's head
 * and earlier list, the position history, the pending changes the header and the fields read, their pay and hours,
 * which count the days they are employed, what a rule gave them, the absence beside their name and their holidays.
 */
export const useRefreshPerson = () => {
  const queryClient = useQueryClient();
  // The person lives in the profile's own SWR cache, so this provider's `mutate`.
  const { mutate } = useSWRConfig();
  return useCallback(
    async (userId: string) => {
      const [person] = await Promise.all([
        mutate<User>(`/api/users/${userId}`),
        queryClient.invalidateQueries({ queryKey: [CURRENT_EMPLOYMENT_QUERY_KEY, userId] }),
        queryClient.invalidateQueries({ queryKey: [USER_EMPLOYMENTS_QUERY_KEY, userId] }),
        queryClient.invalidateQueries({ queryKey: [POSITION_HISTORY_QUERY_KEY, userId] }),
        queryClient.invalidateQueries({ queryKey: userScheduledChangesQueryKey(userId) }),
        queryClient.invalidateQueries({ queryKey: salaryQueryKeys.root }),
        queryClient.invalidateQueries({ queryKey: attendanceQueryKeys.root }),
        queryClient.invalidateQueries({ queryKey: assignmentProvenanceQueryKeys.provenance(userId) }),
        queryClient.invalidateQueries({ queryKey: personAbsenceSummaryQueryKey(userId) }),
        queryClient.invalidateQueries({ queryKey: holidayKeys.person(userId) }),
      ]);
      return person;
    },
    [queryClient, mutate],
  );
};
