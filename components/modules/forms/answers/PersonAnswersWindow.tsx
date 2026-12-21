"use client";

import { PersonName } from "@/components/ui/PersonName";
import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon, ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useShortDates } from "@/lib/date";
import type { FormLook, PersonAnswers } from "@/models/forms";
import { FormIconTile } from "../shared";
import { AnswerValue } from "./AnswerValue";

export type Pager = { index: number; count: number; onPrevious: () => void; onNext: () => void };
/** The form the answers are to, when the window is opened from a person rather than from the form. */
export type AnsweredForm = { name: string; look: FormLook };

/**
 * One person's answers in a centred window: the Answers page's (with a pager through everyone who answered) and the
 * profile's (without). Opened from a profile the person is already known, so the header names the form instead.
 * Never for an anonymous sending — the server refuses it.
 */
export const PersonAnswersWindow: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: PersonAnswers | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  sendingId: string | null;
  /** The window's title while the person is not known yet, and its name for a screen reader. */
  title: string;
  pager?: Pager;
  form?: AnsweredForm;
}> = ({ open, onOpenChange, data, isLoading, error, onRetry, sendingId, title, pager, form }) => {
  const t = useTranslations("formsAnswers");
  const tPeople = useTranslations("formsAnswers.answers.people");
  const dates = useShortDates();
  const person = data?.person ?? null;
  const name = person?.name ?? (data ? tPeople("formerPerson") : title);
  const subtitle = [person?.jobTitle, person?.team].filter(Boolean).join(" · ");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[calc(100vh-2rem)] flex-col gap-0 overflow-hidden rounded-simple-dialog p-0 sm:max-w-[640px]">
        {form ? (
          <div className="flex items-center gap-4 bg-accent-subtle px-8 pt-7 pb-6 pr-14">
            <FormIconTile colour={form.look.colour} icon={form.look.icon} className="size-10" />
            <div className="flex min-w-0 flex-col">
              <DialogTitle className="truncate text-dialog-title" title={form.name}>
                {form.name}
              </DialogTitle>
              {data ? (
                <DialogDescription className="truncate text-label font-normal text-tertiary">{name}</DialogDescription>
              ) : (
                <>
                  <Skeleton className="mt-1 h-4 w-32" />
                  <DialogDescription className="sr-only">{form.name}</DialogDescription>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4 bg-accent-subtle px-8 pt-7 pb-6 pr-14">
            {isLoading ? (
              <Skeleton className="size-12 rounded-pill" />
            ) : (
              <PersonAvatar name={name} avatarUrl={person?.avatarUrl} size={48} ring className="ring-[3px]" />
            )}
            <div className="flex min-w-0 flex-col">
              <DialogTitle className="truncate text-dialog-title">
                <PersonName id={person?.id} name={name} />
              </DialogTitle>
              <DialogDescription className={subtitle ? "truncate text-label text-secondary" : "sr-only"}>{subtitle || title}</DialogDescription>
            </div>
          </div>
        )}

        <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-8 pt-8 pb-9">
          {error ? (
            <ErrorState compact error={error} title={t("answers.error.title")} onRetry={onRetry} />
          ) : isLoading || !data ? (
            [0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-2.5">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-6 w-72" />
              </div>
            ))
          ) : (
            data.answers.map((a) => (
              <section key={a.questionId} className="flex flex-col gap-2.5">
                <h3 className="text-label font-medium text-tertiary">{a.label}</h3>
                <AnswerValue type={a.type} value={a.value} sendingId={sendingId} />
              </section>
            ))
          )}
        </div>

        {(data?.answeredAt || pager) && (
          <div className="flex items-center gap-2 border-t border-divider px-8 pt-4 pb-6">
            {data?.answeredAt && (
              <StatusBadge
                status="approved"
                icon={Tick02Icon}
                label={t("answers.person.answeredOn", { date: dates.date(data.answeredAt, { weekday: true }) })}
              />
            )}
            {pager && (
              <>
                <span className="ml-auto text-label text-tertiary tabular-nums">
                  {t("answers.person.pager", { index: pager.index + 1, count: pager.count })}
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label={t("answers.person.previous")}
                  disabled={pager.index <= 0}
                  onClick={pager.onPrevious}
                >
                  <Icon icon={ArrowLeft01Icon} size="sm" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label={t("answers.person.next")}
                  disabled={pager.index >= pager.count - 1}
                  onClick={pager.onNext}
                >
                  <Icon icon={ArrowRight01Icon} size="sm" />
                </Button>
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
