"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";

export const DRAFT_COUNT_QK = ["PEOPLE_DRAFT_COUNT"];

/**
 * How many people nobody has started yet. A number, not a boolean: the Drafts segment is not drawn at zero, and the
 * backend answers 0 to a reader who cannot reach drafts.
 */
export const useDraftCount = () => {
  const { internalApiClient } = useAppDataContext();

  return useQuery<{ count: number }>({
    queryKey: DRAFT_COUNT_QK,
    queryFn: () => internalApiClient.get<{ count: number }>("/users/drafts/count"),
    // Adding, inviting and deleting a person all happen on another page: counted afresh on the way back.
    staleTime: 0,
  });
};
