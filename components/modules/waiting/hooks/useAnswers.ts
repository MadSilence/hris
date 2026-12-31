"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { ActionResult } from "@/lib/errors/withActionError";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { useAnswerProfileChanges } from "@/components/modules/profileChanges";
import { useInvalidateTasks } from "@/components/modules/tasks/hooks/useTasksQueries";
import { useTickTask } from "@/components/modules/tasks/hooks/useTickTask";
import { timeOffDecisionQueryKey } from "@/components/modules/timeOff/lib/requestQuery";
import { useApproveLeave, type LeaveApproval } from "@/components/modules/timeOff/lib/useApproveLeave";
import { useInvalidateLeave } from "@/components/modules/timeOff/lib/useInvalidateLeave";
import type { DeckCard } from "@/components/modules/waiting/lib/deck";
import type { TimeOffDecisionContext } from "@/models/timeOff";

/**
 * The answers a card can take in place, each held on the server with Undo. Each resolves once the deck is read again (the
 * server leaves an answered card out), or is refused and the card stays.
 */
export const useAnswers = () => {
  const t = useTranslations("home");
  const queryClient = useQueryClient();
  const invalidateLeave = useInvalidateLeave();
  const approveLeave = useApproveLeave();
  const tickTask = useTickTask();
  const { approve: approveChange } = useAnswerProfileChanges();
  // An automation's approval is a task.
  const invalidateApproval = useInvalidateTasks();

  return {
    /** `release`: when the reader takes the answer back, when the server has, and when its moment passed. */
    approve: (
      card: DeckCard,
      accepted: Pick<LeaveApproval, "acceptShortBalance" | "acceptRuleBreaks" | "name">,
      release: { onUndone?: () => void; onTakenBack?: () => void; onSettled: () => void },
      onRefused?: (refused: ActionResult<unknown>) => void,
    ): Promise<boolean> => {
      const back = { ...release, onRefused };
      switch (card.kind) {
        case "TIME_OFF":
          return approveLeave(
            { requestId: card.request.id, version: card.request.version, ...accepted },
            { ...back, quietRefusal: Boolean(onRefused) },
          );
        case "CANCELLATION": {
          const asked = queryClient.getQueryData<TimeOffDecisionContext>(timeOffDecisionQueryKey(card.request.id));
          return holdWithUndo({
            kind: "TIME_OFF_CANCELLATION_CONFIRM",
            targetId: card.request.id,
            message: t("waitingOnYou.toasts.cancellationApproved", { name: asked?.requesterGivenName || asked?.requesterName || t("card.unnamed") }),
            ...back,
            invalidate: invalidateLeave,
          });
        }
        case "AUTOMATION":
          return holdWithUndo({
            kind: "AUTOMATION_APPROVAL_APPROVE",
            targetId: card.task.id,
            message: t("waitingOnYou.toasts.automationApproved", {
              task: card.task.title,
              hasPerson: card.task.subject?.name ? "yes" : "no",
              person: card.task.subject?.name ?? "",
            }),
            ...back,
            invalidate: invalidateApproval,
          });
        case "PROFILE_CHANGE":
          return approveChange(
            { userId: card.change.person.id, firstName: card.change.firstName, what: card.change.what, ids: card.change.fields.map((f) => f.id) },
            back,
          );
        default:
          return Promise.resolve(false);
      }
    },
    markDone: (card: DeckCard, back?: { onTakenBack: () => void; onSettled: () => void }): Promise<boolean> =>
      card.kind === "TASK" ? tickTask(card.task, back) : Promise.resolve(false),
  };
};
