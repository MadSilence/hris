"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { UsersSearchRequest } from "@/models/user/fields";
import { PEOPLE_SEARCH_QK } from "./usePeopleSearch";

/**
 * The N of "Select all N matching", counted the way a whole-filter operation resolves it (`Mode.TABLE`), so the number
 * confirmed is the number written. Asked only once a whole page is selected; under the search's key prefix.
 */
export const usePeopleSearchCount = (
  params: Pick<UsersSearchRequest, "q" | "filters" | "drafts" | "samples">,
  enabled: boolean,
) => {
  const { internalApiClient } = useAppDataContext();
  // *Hide samples* too: the N must be the rows shown, or "Select all N" would reach the hidden samples.
  const body = {
    q: params.q ?? null,
    filters: params.filters ?? null,
    drafts: params.drafts ?? null,
    samples: params.samples ?? null,
  };

  return useQuery<{ count: number }>({
    queryKey: [PEOPLE_SEARCH_QK, "count", body],
    queryFn: () => internalApiClient.query<{ count: number }>("/users/search/count", body),
    enabled,
  });
};
