"use client";

import React from "react";
import { focusManager, MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApiError, RequestTimeoutError } from "@/components/clients/exceptions";
import { getWaitingOnMeQueryKey } from "@/components/modules/notifications/utils/notificationsQueryKeys";

type QueryClientProviderWrapperProps = {
  children: React.ReactNode;
};

/*
 * A background tab is not a paused one. react-query otherwise stops retries and polls while the window is unfocused,
 * so polls stopped in a background tab and a failed read stayed failed. The app therefore counts as focused at all
 * times, and only coming back to the tab is announced, for the few queries that ask to refetch then.
 */
focusManager.setEventListener((announce) => {
  // The module is also loaded on the server, which has no window.
  if (typeof window === "undefined") return undefined;
  const onVisible = () => {
    if (document.visibilityState === "visible") announce();
  };
  window.addEventListener("visibilitychange", onVisible);
  return () => window.removeEventListener("visibilitychange", onVisible);
});
focusManager.setFocused(true);

const QueryClientProviderWrapper: React.FC<QueryClientProviderWrapperProps> = ({ children }) => {
  const [client] = React.useState(
    () => {
      const queryClient: QueryClient = new QueryClient({
        /* What waits on a person (`/me/actions`) can change after almost any write; refreshing it after every
           successful mutation is one small read, and a list of the mutations that matter would go stale. */
        mutationCache: new MutationCache({
          onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: getWaitingOnMeQueryKey() });
          },
        }),
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            /* Ten seconds: concurrent and remount reads dedupe, yet somebody else's change shows on the next visit.
               Reads that must always be fresh (impact counts before a delete, …) set their own 0. */
            staleTime: 10_000,
            /* A refusal is an answer: retrying a 404 or 403 only delays the state that explains it. Server faults are
               still worth retrying, but a read that ran out of time has already kept the person waiting. */
            retry: (failureCount, error) => {
              if (error instanceof RequestTimeoutError) return false;
              const status = error instanceof ApiError ? error.status : undefined;
              if (status !== undefined && status < 500) return false;
              return failureCount < 2;
            },
            /* A browser that believes it is offline would hold a read for ever, and a held read looks like an empty list. */
            networkMode: "always",
          },
        },
      });
      return queryClient;
    },
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

export default QueryClientProviderWrapper;
