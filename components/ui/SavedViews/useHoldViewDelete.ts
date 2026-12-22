"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { HeldActionKind } from "@/models/heldActions";
import type { SavedViewItem } from "./ViewsRow";

type ViewDeleteKind = Extract<HeldActionKind, `${string}_VIEW_DELETE`>;

/** Deletes a saved view after the moment of Undo. `hold` resolves `true` once held; a refusal shows its own toast. */
export const useHoldViewDelete = (kind: ViewDeleteKind, queryKey: QueryKey) => {
  const t = useTranslations("common.savedViews");
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = useState(false);

  const hold = async (view: SavedViewItem): Promise<boolean> => {
    setIsPending(true);
    try {
      return await holdWithUndo({
        kind,
        targetId: view.id,
        message: t("deleted", { name: view.name }),
        invalidate: () => queryClient.invalidateQueries({ queryKey }),
      });
    } finally {
      setIsPending(false);
    }
  };

  return { hold, isPending };
};
