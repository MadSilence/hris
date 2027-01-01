"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { skipFinishProfileAction } from "@/components/modules/firstRun/actions";
import { useSaveUserSettings } from "@/components/hooks/useSaveUserSettings";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { showActionError } from "@/lib/errors/errorToast";
import { getWaitingOnMeQueryKey } from "@/lib/queryKeys/notifications";
import { buildDeck, cardKey, skipCard } from "@/components/modules/waiting/lib/deck";
import { useWaitingOnMe } from "@/components/hooks/useWaitingOnMe";

/** What waits on the reader, as cards in their order: one list (`/me/actions`) for Home and the inbox. */
export const useDeck = (enabled = true) => {
  const settings = useUserSettings();
  const waiting = useWaitingOnMe(enabled);
  const me = useCurrentUser();
  const save = useSaveUserSettings();
  const queryClient = useQueryClient();
  const [skipped, setSkipped] = useState<string[]>([]);
  // Answered here and held on the server: gone from the deck at once, so nothing is left under the Undo toast.
  const [answered, setAnswered] = useState<string[]>([]);
  const stored = settings.data?.homeSkipped;
  useEffect(() => {
    if (stored) setSkipped(stored);
  }, [stored]);

  const deck = useMemo(
    () =>
      buildDeck({
        requests: waiting.data?.requests ?? [],
        tasks: waiting.data?.tasks ?? [],
        agreements: waiting.data?.agreements ?? [],
        envelopes: waiting.data?.envelopes ?? [],
        hours: waiting.data?.hours ?? null,
        userId: me.userId,
        profileFields: waiting.data?.profileFields ?? [],
        profileChanges: waiting.data?.profileChanges ?? [],
        undelivered: waiting.data?.undelivered,
        skipped,
      }).filter((card) => !answered.includes(card.key)),
    [waiting.data, skipped, answered, me.userId],
  );

  const keep = (next: string[]) => {
    setSkipped(next);
    // Kept for this person between visits; a save that fails only loses the order.
    save.mutate({ homeSkipped: next }, { onError: () => undefined });
  };
  const undoAnswer = (key: string) => setAnswered((keys) => keys.filter((k) => k !== key));
  const putProfileAway = async () => {
    setAnswered((keys) => [...keys, cardKey.profile]);
    const result = await skipFinishProfileAction();
    if (result.status !== ActionStatus.SUCCESS) {
      undoAnswer(cardKey.profile);
      showActionError(result);
      return;
    }
    await queryClient.invalidateQueries({ queryKey: getWaitingOnMeQueryKey() });
  };
  const skip = (key: string) => (key === cardKey.profile ? void putProfileAway() : keep(skipCard(skipped, key, deck)));

  return {
    deck,
    skip,
    waiting: waiting.data,
    answer: (key: string) => setAnswered((keys) => [...keys, key]),
    undo: undoAnswer,
    loading: waiting.isLoading,
    error: waiting.error,
    refetch: () => waiting.refetch(),
  };
};
