"use client";

import { errorCodes } from "@/lib/errors/codes";
import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { useAppFrame } from "@/components/layout/AppFrame";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { forgetSaving, keepSaving } from "@/lib/feedback/keepSaving";
import { useShortDates } from "@/lib/date";
import { savingKeys } from "@/lib/editorRead";
import { useInvalidateTasks } from "@/components/modules/tasks/hooks/useTasksQueries";
import type { Answers, FileAnswer } from "@/models/forms";
import { saveFormDraftAction, submitFormAction } from "../actions";
import { useFillForm, useInvalidateForms } from "../hooks";
import { FormFill } from "./FormFill";
import { FormFillSkeleton } from "./FormFillSkeleton";
import { FormPageBar } from "./FormPageBar";

/** A refusal that means the form changed under the person: reading it again shows the end it reached. */
const SETTLED = new Set<string>([errorCodes.form.SENDING_CLOSED, errorCodes.form.ANSWERED_ALREADY]);

/** A form one was sent, answered on its own page. The server refuses anybody it was not sent to. */
export function FormAnswerPage({ recipientId }: { recipientId: string }) {
  useAppFrame("full");
  const t = useTranslations("formsFill");
  const dates = useShortDates();
  const { internalApiClient } = useAppDataContext();
  const { data: form, error, isLoading, refetch } = useFillForm(recipientId);
  const invalidateForms = useInvalidateForms();
  const invalidateTasks = useInvalidateTasks();

  const draftKey = savingKeys.formAnswers(recipientId);
  const saveDraft = useCallback(
    (answers: Answers) =>
      keepSaving(draftKey, () => saveFormDraftAction({ recipientId, answers }), {
        offline: t("connection.offline"),
        back: t("connection.back"),
      }),
    [draftKey, recipientId, t],
  );

  const submit = async (answers: Answers): Promise<string | null> => {
    const result = await submitFormAction({ recipientId, answers });
    if (result.status === ActionStatus.SUCCESS) {
      forgetSaving(draftKey);
      void invalidateForms();
      void invalidateTasks();
      return null;
    }
    if (result.code && SETTLED.has(result.code)) void invalidateForms();
    return result.errorMessage ?? null;
  };

  const upload = (file: File, onProgress: (percent: number) => void) => {
    const body = new FormData();
    body.append("file", file);
    return internalApiClient
      .upload<{ id: string; name: string; size: number }>(`/forms/answer/${recipientId}/files`, body, onProgress)
      .then((f): FileAnswer => ({ fileId: f.id, name: f.name, size: f.size }));
  };

  return (
    <div className="flex h-full flex-col">
      <FormPageBar
        look={form?.look ?? null}
        name={form ? form.name : null}
        fallback="/tasks"
        note={form?.dueOn ? <span className="hidden shrink-0 text-label font-normal text-tertiary sm:inline">{t("due", { date: dates.date(form.dueOn, { weekday: true }) })}</span> : null}
      />
      <div className="min-h-0 flex-1 overflow-auto">
        {isLoading ? (
          <FormFillSkeleton />
        ) : error || !form ? (
          <ErrorState error={error} title={t("loadError")} onRetry={() => void refetch()} />
        ) : (
          <FormFill key={form.recipientId} form={form} mode="answer" onSaveDraft={saveDraft} onSubmit={submit} onUpload={upload} />
        )}
      </div>
    </div>
  );
}
