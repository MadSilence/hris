"use client";

import * as React from "react";
import { QueryClientContext } from "@tanstack/react-query";
import { unstable_serialize, useSWRConfig } from "swr";
import { accessQueryKeys } from "@/components/auth/accessQueryKeys";

/**
 * What a "Try again" asks for besides its own region: the session, the person, the company and the rights, where an
 * outage left them unread. Without it one region comes back under a page that still knows nobody's name.
 */
export function useRetryWhatFailed(): () => void {
  const { cache, mutate } = useSWRConfig();
  // The context, not `useQueryClient`: an error state is also drawn on pages outside the app's providers.
  const queryClient = React.useContext(QueryClientContext);
  return React.useCallback(() => {
    void mutate((key) => {
      const state = cache.get(unstable_serialize(key));
      return state?.error !== undefined || state?.data === undefined;
    });
    void queryClient?.refetchQueries({
      queryKey: accessQueryKeys.meAccess(),
      predicate: (query) => query.state.status === "error",
    });
  }, [cache, mutate, queryClient]);
}
