"use client";

import { useCallback, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { ActionResult } from "@/lib/errors/withActionError";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { calendarFeedsService } from "@/components/modules/calendarFeeds/services/calendarFeedsService";
import {
  issueCalendarFeedAction,
  rotateCalendarFeedAction,
} from "@/components/modules/calendarFeeds/actions/calendarFeedActions";
import type { CalendarFeedDTO, CalendarFeedKind } from "@/api/modules/calendarFeeds/dto";

const CALENDAR_FEEDS_QUERY_KEY = ["calendarFeeds", "mine"] as const;

const unwrap = <T,>(result: ActionResult<T>): T => {
  if (result.status === ActionStatus.ERROR) {
    const error = new Error(result.errorMessage || fallbackErrorMessage()) as Error & { code?: string };
    error.code = result.code;
    throw error;
  }
  return result.data as T;
};

const absolute = (path: string) => `${window.location.origin}/api${path}`;

type Args = {
  kind: CalendarFeedKind;
  calendarId?: string | null;
  enabled?: boolean;
};

/**
 * One subscription link of the signed-in person. Only its hash is kept, so an existing link can never be shown
 * again: `existing` says one is out there, `url` is set only right after a link is made, and a new one is had by
 * replacing the old.
 */
export const useCalendarFeedLink = ({ kind, calendarId = null, enabled = true }: Args) => {
  const queryClient = useQueryClient();
  const [url, setUrl] = useState<string | null>(null);

  const feeds = useQuery({
    queryKey: CALENDAR_FEEDS_QUERY_KEY,
    queryFn: () => calendarFeedsService.listMine(),
    enabled,
  });
  const existing: CalendarFeedDTO | null =
    feeds.data?.find((feed) => feed.kind === kind && (feed.calendarId ?? null) === calendarId) ?? null;

  const make = useMutation({
    mutationFn: async (replace: boolean) =>
      unwrap(await (replace ? rotateCalendarFeedAction : issueCalendarFeedAction)({ kind, calendarId })),
    onSuccess: (feed) => {
      setUrl(feed?.path ? absolute(feed.path) : null);
      void queryClient.invalidateQueries({ queryKey: CALENDAR_FEEDS_QUERY_KEY });
    },
  });

  const { reset } = make;
  const forget = useCallback(() => {
    setUrl(null);
    reset();
  }, [reset]);

  return {
    feeds,
    existing,
    url,
    /** Makes the first link. */
    create: () => make.mutateAsync(false),
    /** Ends the existing link and makes a new one. */
    replace: () => make.mutateAsync(true),
    isPending: make.isPending,
    error: make.error,
    /** Drops the shown URL and any refusal — when the dialog showing them closes. */
    forget,
  };
};
