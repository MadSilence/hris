"use client";

import { useMemo } from "react";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { UsersSearchItemDTO, UsersSearchRequest, UsersSearchResponseDTO } from "@/models/user/fields";
import { PEOPLE_SEARCH_QK } from "@/lib/queryKeys/people";

const NO_ITEMS: UsersSearchItemDTO[] = [];

// Cursor-paginated variant of usePeopleSearch. Shares the PEOPLE_SEARCH_QK prefix so
// role mutations keep invalidating both.
export const usePeopleSearchInfinite = (params: Omit<UsersSearchRequest, "cursor">, enabled = true) => {
  const { internalApiClient } = useAppDataContext();

  const query = useInfiniteQuery<UsersSearchResponseDTO>({
    queryKey: [PEOPLE_SEARCH_QK, "infinite", params],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) =>
      internalApiClient.query<UsersSearchResponseDTO>("/users/search", {
        ...params,
        cursor: pageParam ?? null,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    /**
     * Keep the rows on screen while the next answer is fetched: every parameter is a control the reader is holding
     * (search box, sort, filters, columns), and without it each change collapsed the whole table into a skeleton.
     */
    placeholderData: keepPreviousData,
    enabled,
  });

  // One array per answer, not per render: a grouped list hands each group's ids up from an effect, and a fresh array
  // every render loops it ("Maximum update depth exceeded").
  const items: UsersSearchItemDTO[] = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? NO_ITEMS,
    [query.data],
  );

  return { ...query, items };
};
