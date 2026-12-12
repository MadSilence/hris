"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { previewEnabled } from "../seam/noddoAssistant";

export const ASSISTANT_STATUS_QUERY_KEY = "assistant-status";

export type AssistantStatus = {
  available: boolean;
  reason: "UNAVAILABLE" | "TURNED_OFF" | "NO_RIGHT" | "IMPERSONATED" | null;
};

const STORAGE_KEY = "hris_assistant_status_v1";

type Stored = { userId: string; available: boolean };

const readStored = (userId: string | undefined): boolean | undefined => {
  if (!userId || typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const stored = JSON.parse(raw) as Stored;
    return stored.userId === userId && typeof stored.available === "boolean" ? stored.available : undefined;
  } catch {
    return undefined;
  }
};

const writeStored = (value: Stored) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // ignore
  }
};

const noSubscription = () => () => {};

/**
 * Whether there is an assistant for this person — the panel's tab, Chat in the menu and Home's asking all follow it:
 * absent where it is switched off, there is no model here, no right, or the person is acted as by somebody else. The
 * development preview always has it. Until the server answers it is absent, so nothing flashes in and out; the last
 * answer this browser had for the same person stands in meanwhile, so the menu does not jump on every load.
 */
export const useAssistantShown = (): boolean => useAssistantPresence() === "shown";

/**
 * Known to have no assistant: acting as somebody else, or the server said so. Not while the answer is awaited or the
 * question failed, so a page that leaves on it never leaves a person who has one.
 */
export const useAssistantAbsent = (): boolean => useAssistantPresence() === "absent";

const useAssistantPresence = (): "shown" | "absent" | "unknown" => {
  const preview = previewEnabled();
  const { userId, impersonating } = useCurrentUser();
  // Read only after hydration: the server's first render knows no stored answer.
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const stored = useMemo(() => (hydrated ? readStored(userId) : undefined), [hydrated, userId]);
  const { data } = useQuery({
    queryKey: [ASSISTANT_STATUS_QUERY_KEY],
    queryFn: () => internalApiClient.get<AssistantStatus>("/assistant/status"),
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: !preview,
  });
  const answered = data?.available;
  useEffect(() => {
    if (userId && !impersonating && answered !== undefined) writeStored({ userId, available: answered });
  }, [userId, impersonating, answered]);
  if (preview) return "shown";
  // Acting as somebody else never asks their assistant, whatever was stored for them.
  if (impersonating) return "absent";
  if (answered === false) return "absent";
  return (answered ?? stored) === true ? "shown" : "unknown";
};
