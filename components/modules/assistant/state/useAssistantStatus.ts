import { useQuery } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import { previewEnabled } from "../seam/noddoAssistant";

export const ASSISTANT_STATUS_QUERY_KEY = "assistant-status";

export type AssistantStatus = {
  available: boolean;
  reason: "UNAVAILABLE" | "TURNED_OFF" | "NO_RIGHT" | "IMPERSONATED" | null;
};

/**
 * Whether the panel shows at all: hidden where there is no assistant for this person — switched off, no model here,
 * no right, or acting as somebody else. The development preview always shows it. Until the answer arrives it stays
 * hidden, so it never flashes in and out.
 */
export const useAssistantShown = (): boolean => {
  const preview = previewEnabled();
  const { data } = useQuery({
    queryKey: [ASSISTANT_STATUS_QUERY_KEY],
    queryFn: () => internalApiClient.get<AssistantStatus>("/assistant/status"),
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: !preview,
  });
  return preview || data?.available === true;
};
