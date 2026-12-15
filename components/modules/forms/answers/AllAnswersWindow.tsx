"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { UserIcon } from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PersonAvatar } from "@/components/modules/automations/shared";
import type { QuestionSummary } from "@/models/forms";
import { useQuestionAnswers } from "../hooks";
import { isFileAnswer } from "./answersMath";
import { FileLink, Quote, useAnswerText } from "./AnswerValue";

/** Every answer to one question. A face before each when the sending names people; a blank circle when it does not. */
export const AllAnswersWindow: React.FC<{
  sendingId: string;
  question: QuestionSummary | null;
  anonymous: boolean;
  onClose: () => void;
}> = ({ sendingId, question, anonymous, onClose }) => {
  const t = useTranslations("formsAnswers");
  const tForms = useTranslations("forms");
  const text = useAnswerText();
  const answers = useQuestionAnswers(sendingId, question?.questionId ?? null);

  return (
    <Dialog open={question !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[calc(100vh-2rem)] flex-col gap-0 overflow-hidden rounded-simple-dialog p-0 sm:max-w-[680px]">
        {question && (
          <>
            <div className="flex flex-col gap-1 px-8 pt-7 pb-4 pr-14">
              <DialogTitle className="text-dialog-title">{question.label}</DialogTitle>
              <DialogDescription className="text-label text-secondary">
                {t("answers.card.meta", { type: tForms(`questionType.${question.type}`), count: question.answers })}
              </DialogDescription>
            </div>
            <ul className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-8 pt-2 pb-8">
              {answers.error ? (
                <li>
                  <ErrorState compact error={answers.error} title={t("answers.error.title")} onRetry={() => void answers.refetch()} />
                </li>
              ) : answers.isLoading || !answers.data ? (
                [0, 1, 2, 3].map((i) => (
                  <li key={i}>
                    <Skeleton className="h-12 w-full" />
                  </li>
                ))
              ) : (
                answers.data.answers.map((a, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    {anonymous || !a.person ? (
                      <span
                        aria-label={t("answers.person.anonymousAuthor")}
                        className="mt-2 inline-flex size-8 shrink-0 items-center justify-center rounded-pill bg-mist"
                      >
                        <Icon icon={UserIcon} size="sm" className="text-tertiary" />
                      </span>
                    ) : (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="mt-2 shrink-0">
                            <PersonAvatar name={a.person.name} avatarUrl={a.person.avatarUrl} size={32} />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>{a.person.name}</TooltipContent>
                      </Tooltip>
                    )}
                    <Quote className="min-w-0 flex-1">
                      {isFileAnswer(a.value) ? <FileLink file={a.value} sendingId={sendingId} /> : text(a.value)}
                    </Quote>
                  </li>
                ))
              )}
            </ul>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
