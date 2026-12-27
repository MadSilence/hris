"use client";

import { WHOS_OUT_QUERY_KEY } from "@/components/modules/home/hooks/whosOutQueryKey";
import { useCallback, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";

import { useCanAccess } from "@/components/auth/useAccess";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { WhosOut } from "@/models/home";
import { useShortDates } from "@/lib/date";

/**
 * "· on leave until 4 Jan" beside a person in a delegate picker: they can still be picked, the reader only learns
 * they are away. Read from Home's Who's Out for today, so it names only leave the reader may see on the calendar,
 * and only decided leave — a request still waiting is nobody else's business.
 */
export const useOnLeaveNote = (enabled = true): ((userId: string) => string | null) => {
  const t = useTranslations("common");
  const dates = useShortDates();
  const canSee = useCanAccess("PEOPLE.CALENDAR", "VIEW");
  const { internalApiClient } = useAppDataContext();
  // Home's own key, so the two share one answer; Home's hook is not imported because its module pulls in server actions.
  const query = useQuery<WhosOut>({
    queryKey: [...WHOS_OUT_QUERY_KEY, "TODAY", "EVERYONE"],
    queryFn: () => internalApiClient.get<WhosOut>("/home/whos-out?range=TODAY&audience=EVERYONE"),
    enabled: enabled && canSee,
    staleTime: 60_000,
  });

  const until = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const row of query.data?.people ?? []) {
      if (row.status === "PENDING") continue;
      map.set(row.userId, row.lastDay ?? null);
    }
    return map;
  }, [query.data]);

  return useCallback((userId: string) => {
    if (!until.has(userId)) return null;
    const last = until.get(userId);
    return last ? t("userPicker.onLeaveUntil", { date: dates.date(last, { hideYear: true }) }) : t("userPicker.onLeave");
  }, [until, t, dates]);
};
