"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import { useHoldViewDelete, useReorderViews } from "@/components/ui/SavedViews";
import type { CalendarView, CalendarViewPayload } from "@/models/calendarView";
import {
  createCalendarViewAction,
  reorderCalendarViewsAction,
  updateCalendarViewAction,
} from "@/components/modules/calendar/actions/calendarViewActions";
import { unwrapAction } from "@/lib/errors/unwrapAction";

export const CALENDAR_VIEWS_QK = ["CALENDAR_VIEWS"];

/** The reader's own views, in the order they put them. */
export const useCalendarViews = () =>
  useQuery<CalendarView[]>({
    queryKey: CALENDAR_VIEWS_QK,
    queryFn: () => internalApiClient.get<CalendarView[]>("/calendar-views"),
    staleTime: 60 * 1000,
  });

export const useCalendarViewMutations = () => {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: CALENDAR_VIEWS_QK });

  const create = useMutation({
    mutationFn: (vars: { name: string; payload: CalendarViewPayload }) =>
      createCalendarViewAction(vars.name, vars.payload).then(unwrapAction),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: (vars: { id: string; name: string; payload: CalendarViewPayload }) =>
      updateCalendarViewAction(vars.id, vars.name, vars.payload).then(unwrapAction),
    onSuccess: invalidate,
  });

  const remove = useHoldViewDelete("CALENDAR_VIEW_DELETE", CALENDAR_VIEWS_QK);

  const reorder = useReorderViews<CalendarView>(CALENDAR_VIEWS_QK, (ids) => reorderCalendarViewsAction(ids).then(unwrapAction));

  return { create, update, remove, reorder };
};
