"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { InternalApiClient } from "@/components/clients/apiClient";
import type { UsersSearchRequest } from "@/models/user/fields";
import { PEOPLE_SEARCH_QK } from "@/lib/queryKeys/people";

type CountParams = Pick<UsersSearchRequest, "q" | "filters" | "drafts" | "samples">;

/** One count, one key, whoever asks: *Hide samples* is part of it, or the number would not be the rows shown. */
export const peopleCountQuery = (client: InternalApiClient, params: CountParams) => {
  const body = {
    q: params.q ?? null,
    filters: params.filters?.length ? params.filters : null,
    drafts: params.drafts ?? null,
    samples: params.samples ?? null,
  };
  return {
    queryKey: [PEOPLE_SEARCH_QK, "count", body],
    queryFn: () => client.query<{ count: number }>("/users/search/count", body),
  };
};

/**
 * The N of "Select all N matching", counted the way a whole-filter operation resolves it (`Mode.TABLE`), so the number
 * confirmed is the number written. Under the search's key prefix.
 */
export const usePeopleSearchCount = (
  params: CountParams,
  enabled: boolean,
) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<{ count: number }>({ ...peopleCountQuery(internalApiClient, params), enabled });
};
