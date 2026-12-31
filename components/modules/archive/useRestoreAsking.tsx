"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { internalApiClient } from "@/components/clients/apiClient";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { ActionError } from "@/lib/errors/ActionError";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { PausedRule, RestoreConsequences } from "@/models/archive";
import { PausedRulesNotice } from "./PausedRulesNotice";

/** The `/api` path of what is being restored. */
export type RestorableResource =
  | "offices"
  | "legal-entities"
  | "job-roles"
  | "forms"
  | "reviews/forms"
  | "lifecycle/templates"
  | "time-off/policies"
  | "documents/templates";

type Target = { id: string; name: string };

type Params = {
  resource: RestorableResource;
  /** Restores it. A refusal may be a rejection or an action's ERROR envelope. */
  restore: (id: string) => Promise<unknown>;
  /** Archives it again. Given, the restore is said on a card with Undo. */
  undo?: (target: Target) => Promise<unknown>;
};

const isRefusal = (result: unknown): result is ActionResult<never> =>
  typeof result === "object" && result !== null && "status" in result && result.status === ActionStatus.ERROR;

/**
 * Restores at once, unless flows stay paused after it: then it names them first. An impact that could not be read
 * is something to say too. Undo, when there is one, is a second act: on a page its reader goes on working with what came
 * back, which a hold would not let them. Without the dialog a refusal is the sliding card; with it, it stays inside.
 */
export const useRestoreAsking = ({ resource, restore, undo }: Params) => {
  const t = useTranslations("common.archiveImpact");
  const tCommon = useTranslations("common");
  const [asked, setAsked] = React.useState<{ target: Target; rules: PausedRule[] | null } | null>(null);
  const [isPending, setIsPending] = React.useState(false);
  const [refusal, setRefusal] = React.useState<string | null>(null);
  const running = React.useRef(false);

  const send = async (sent: Promise<unknown>) => {
    const result = await sent;
    if (isRefusal(result)) throw new ActionError(result);
  };

  const run = async (target: Target, rules: PausedRule[] | null) => {
    await send(restore(target.id));
    if (!undo) return;
    showUndoToast({
      message: tCommon("unarchivedToast", { name: target.name, parents: "none", flows: rules?.length ?? -1 }),
      name: target.name,
      onUndo: () => send(undo(target)),
    });
  };

  const start = async (target: Target) => {
    if (running.current) return;
    running.current = true;
    setIsPending(true);
    try {
      let rules: PausedRule[] | null = null;
      try {
        rules = (await internalApiClient.get<RestoreConsequences>(`/${resource}/${target.id}/restore-impact`)).pausedRules;
      } catch {
        rules = null;
      }
      if (rules?.length === 0) await run(target, rules);
      else {
        setRefusal(null);
        setAsked({ target, rules });
      }
    } catch (error) {
      showError(error);
    } finally {
      running.current = false;
      setIsPending(false);
    }
  };

  const confirm = async () => {
    if (!asked) return;
    setIsPending(true);
    setRefusal(null);
    try {
      await run(asked.target, asked.rules);
      setAsked(null);
    } catch (error) {
      setRefusal(messageForError(error));
    } finally {
      setIsPending(false);
    }
  };

  const dialog = asked && (
    <ConfirmActionModal
      isOpen
      title={t("restoreTitle", { name: asked.target.name })}
      description={t("restoreBody")}
      confirmLabel={t("unarchive")}
      isLoading={isPending}
      errorMessage={refusal}
      onConfirmAction={confirm}
      onCancelAction={() => setAsked(null)}
    >
      <PausedRulesNotice rules={asked.rules ?? undefined} isError={asked.rules === null} />
    </ConfirmActionModal>
  );

  return { start, isPending, dialog };
};
