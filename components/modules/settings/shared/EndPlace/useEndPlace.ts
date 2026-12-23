import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import type { MovePeopleInput, PlaceArchiveImpact, PlaceDeleteImpact, PlacementKind } from "@/models/placement";
import { movePeopleAction } from "./movePeopleAction";

export type PlaceEnding = "archive" | "delete";

/** Who is inside and what goes with it. Asked fresh each time: the reader decides on the answer. */
export const usePlaceImpact = (kind: PlacementKind, id: string, ending: PlaceEnding) =>
  useQuery({
    queryKey: ["PLACE_IMPACT", kind, id, ending],
    queryFn: () => internalApiClient.get<PlaceArchiveImpact & Partial<PlaceDeleteImpact>>(`/${kind}/${id}/${ending}-impact`),
    staleTime: 0,
    gcTime: 0,
    retry: 1,
    refetchOnWindowFocus: false,
  });

export const useMovePeople = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: MovePeopleInput) => unwrapAction(await movePeopleAction(input)),
    // Profiles, lists, the chart and every count of the place show where people are; what is not open is read again later.
    onSuccess: () => {
      void client.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] !== "PLACE_IMPACT" });
    },
  });
};
