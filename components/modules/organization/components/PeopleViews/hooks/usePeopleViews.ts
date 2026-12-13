"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { PeopleView, ViewPayload } from "@/models/peopleView";
import type { FilterDTO } from "@/models/user/fields";
import { PEOPLE_SEARCH_QK } from "@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearch";
import {
  createViewAction,
  deleteViewAction,
  renameViewAction,
  reorderViewsAction,
  type ViewActionResult,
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

/** Turns the action envelope into a rejected mutation, which is what react-query needs. */
function unwrap<T>(result: ViewActionResult<T>): T {
  if (result.status !== ActionStatus.SUCCESS) {
    throw new Error(result.errorMessage ?? "Action failed");
  }
  return result.data as T;
}

export const usePeopleViewMutations = () => {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: PEOPLE_VIEWS_QK });

  const create = useMutation({
    mutationFn: (vars: { name: string; payload: ViewPayload }) => createViewAction(vars.name, vars.payload).then(unwrap),
    onSuccess: invalidate,
  });

  const rename = useMutation({
    mutationFn: (vars: { id: string; name: string }) => renameViewAction(vars.id, vars.name).then(unwrap),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteViewAction(id).then(unwrap),
    onSuccess: invalidate,
  });

  /**
   * Drop saves the order at once. The row moves before the answer — a pill that jumps back while the request is out
   * reads as a refusal — and a real refusal puts the old order back.
   */
  const reorder = useMutation({
    mutationFn: (ids: string[]) => reorderViewsAction(ids).then(unwrap),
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
 * The count beside each view: the people its filters show, within the reader's own scope — the table's count, so
 * the number matches what the view opens to. One read per distinct set of filters; a count the server refuses is
 * simply not shown.
 */
/** Each view's count by id; null while it is asked, so the pill keeps its place. A count that failed is left out. */
export const usePeopleViewCounts = (views: { id: string; filters: FilterDTO[] }[]): Record<string, number | null> => {
  const { internalApiClient } = useAppDataContext();
  const results = useQueries({
    queries: views.map((view) => {
      const body = { q: null, filters: view.filters.length ? view.filters : null, drafts: null };
      return {
        queryKey: [PEOPLE_SEARCH_QK, "count", body],
        queryFn: () => internalApiClient.post<{ count: number }>("/users/search/count", body),
        staleTime: 60_000,
      };
    }),
  });
  const counts: Record<string, number | null> = {};
  views.forEach((view, i) => {
    const total = results[i]?.data?.count;
    if (typeof total === "number") counts[view.id] = total;
    else if (results[i]?.isPending) counts[view.id] = null;
  });
  return counts;
};
