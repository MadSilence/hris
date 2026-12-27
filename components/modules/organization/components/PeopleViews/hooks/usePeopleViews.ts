"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useHoldViewDelete } from "@/components/ui/SavedViews";
import type { PeopleView, ViewPayload } from "@/models/peopleView";
import type { FilterDTO, UsersSearchRequest } from "@/models/user/fields";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { peopleCountQuery } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearchCount";
import { peopleHeld } from "@/components/modules/organization/hooks/usePeopleSearch/peopleHeld";
import {
  createViewAction,
  renameViewAction,
  reorderViewsAction,
} from "@/components/modules/organization/components/PeopleViews/actions/peopleViewActions";

export const PEOPLE_VIEWS_QK = ["PEOPLE_VIEWS"];

/** The reader's own views, in the order they put them, each already stripped to their field access. */
export const usePeopleViews = () => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PeopleView[]>({
    queryKey: PEOPLE_VIEWS_QK,
    queryFn: () => internalApiClient.get<PeopleView[]>("/people-views"),
    staleTime: 60 * 1000,
  });
};

export const usePeopleViewMutations = () => {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: PEOPLE_VIEWS_QK });

  const create = useMutation({
    mutationFn: (vars: { name: string; payload: ViewPayload }) => createViewAction(vars.name, vars.payload).then(unwrapAction),
    onSuccess: invalidate,
  });

  const rename = useMutation({
    mutationFn: (vars: { id: string; name: string }) => renameViewAction(vars.id, vars.name).then(unwrapAction),
    onSuccess: invalidate,
  });

  const remove = useHoldViewDelete("PEOPLE_VIEW_DELETE", PEOPLE_VIEWS_QK);

  /**
   * Drop saves the order at once. The row moves before the answer — a pill that jumps back while the request is out
   * reads as a refusal — and a real refusal puts the old order back.
   */
  const reorder = useMutation({
    mutationFn: (ids: string[]) => reorderViewsAction(ids).then(unwrapAction),
    onMutate: async (ids: string[]) => {
      await queryClient.cancelQueries({ queryKey: PEOPLE_VIEWS_QK });
      const previous = queryClient.getQueryData<PeopleView[]>(PEOPLE_VIEWS_QK);
      if (previous) {
        const byId = new Map(previous.map((v) => [v.id, v]));
        const next = ids.map((id) => byId.get(id)).filter((v): v is PeopleView => v !== undefined);
        queryClient.setQueryData(PEOPLE_VIEWS_QK, [...next, ...previous.filter((v) => !ids.includes(v.id))]);
      }
      return { previous };
    },
    onError: (_error, _ids, context) => {
      if (context?.previous) queryClient.setQueryData(PEOPLE_VIEWS_QK, context.previous);
    },
    onSuccess: (views) => queryClient.setQueryData(PEOPLE_VIEWS_QK, views),
  });

  return { create, rename, remove, reorder };
};

/**
 * How many people each view shows, by its id; null while it is asked, so the pill keeps its place. A count that failed is left out.
 * `filters` null: what the view filters by is not known yet, so nothing is asked.
 */
export const usePeopleViewCounts = (
  views: { id: string; filters: FilterDTO[] | null }[],
  samples: UsersSearchRequest["samples"],
  everyStatus = false,
): Record<string, number | null> => {
  const { internalApiClient } = useAppDataContext();
  const results = useQueries({
    queries: views.map((view) => ({
      ...peopleCountQuery(internalApiClient, { filters: view.filters, samples, drafts: peopleHeld(view.filters, everyStatus) }),
      enabled: view.filters !== null,
      staleTime: 60_000,
    })),
  });
  const counts: Record<string, number | null> = {};
  views.forEach((view, i) => {
    const total = results[i]?.data?.count;
    if (typeof total === "number") counts[view.id] = total;
    else if (results[i]?.isPending) counts[view.id] = null;
  });
  return counts;
};
