"use client";

import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";

/**
 * Drop saves the order at once. The pill moves before the answer — one that jumps back while the request is out reads as
 * a refusal — and a real refusal puts the old order back.
 */
export const useReorderViews = <V extends { id: string }>(queryKey: QueryKey, save: (ids: string[]) => Promise<V[]>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: save,
    onMutate: async (ids: string[]) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<V[]>(queryKey);
      if (previous) {
        const byId = new Map(previous.map((v) => [v.id, v]));
        const next = ids.map((id) => byId.get(id)).filter((v): v is V => v !== undefined);
        queryClient.setQueryData(queryKey, [...next, ...previous.filter((v) => !ids.includes(v.id))]);
      }
      return { previous };
    },
    onError: (_error, _ids, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSuccess: (views) => queryClient.setQueryData(queryKey, views),
  });
};
