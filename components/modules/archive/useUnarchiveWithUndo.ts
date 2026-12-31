"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { internalApiClient } from "@/components/clients/apiClient";
import { showError } from "@/lib/errors/errorToast";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { ArchivedParent, RestoreConsequences } from "@/models/archive";
import type { HeldActionKind } from "@/models/heldActions";
import { addComingBack, dropComingBack } from "./comingBack";

type UnarchiveKind = Extract<HeldActionKind, `${string}_UNARCHIVE`>;

type Params<Impact, Body> = {
  kind: UnarchiveKind;
  /** The `/api` path of what comes back; left out for a thing nothing else depends on, which is read nowhere. */
  resource?: string;
  invalidate: () => unknown;
  /** What comes back with it. Given, an impact that could not be read stops the whole: it cannot be guessed. */
  body?: (impact: Impact) => Body;
};

/**
 * Brings an archived item back at once, with Undo and no question. Held on the server: archiving it again would run its
 * consequences a second time. The card says how many flows stay off, and what above it came back too. `back`: what the
 * list already shows as live, each with the body it was sent with.
 */
export const useUnarchiveWithUndo = <
  Impact extends RestoreConsequences & { archivedParents?: ArchivedParent[] } = RestoreConsequences,
  Body extends Record<string, unknown> = Record<string, unknown>,
>({
  kind, resource, invalidate, body,
}: Params<Impact, Body>) => {
  const t = useTranslations("common");
  const [back, setBack] = React.useState<ReadonlyMap<string, Body | undefined>>(new Map());
  const [busy, setBusy] = React.useState(false);

  const start = async (target: { id: string; name: string }) => {
    if (busy) return;
    setBusy(true);
    try {
      let impact: Impact | null = null;
      try {
        if (resource) impact = await internalApiClient.get<Impact>(`/${resource}/${target.id}/restore-impact`);
      } catch (error) {
        if (body) return showError(error);
      }
      const parents = impact?.archivedParents?.map((one) => one.name).join(", ");
      const letGo = () => {
        dropComingBack(kind, target.id);
        setBack((before) => new Map([...before].filter(([id]) => id !== target.id)));
      };
      const sent = body && impact ? body(impact) : undefined;
      const held = await holdWithUndo({
        kind,
        targetId: target.id,
        ...(sent ? { payload: sent } : {}),
        message: t("unarchivedToast", {
          name: target.name,
          parents: parents || "none",
          flows: impact ? impact.pausedRules.length : resource ? -1 : 0,
        }),
        name: target.name,
        invalidate,
        onUndone: letGo,
        onSettled: letGo,
      });
      if (held) {
        addComingBack(kind, target.id);
        setBack((before) => new Map(before).set(target.id, sent));
      }
    } finally {
      setBusy(false);
    }
  };
  return { back, busy, start };
};
