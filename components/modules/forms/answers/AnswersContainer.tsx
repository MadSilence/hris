"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon, Download04Icon, Notification03Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { useMayChange } from "@/components/auth/useMayChange";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { triggerExportDownload } from "@/components/modules/settings/shared/ExportDataModal";
import { TagChip } from "@/components/ui/TagChip";
import { useDisplayLocale } from "@/lib/date";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { QuestionSummary, Sending, SendingPerson } from "@/models/forms";
import { firstNameOf } from "../send";
import { useInvalidateForms, usePersonAnswers, useSending, useSendingPeople, useSendingSummary } from "../hooks";
import { FormIconTile } from "../shared";
import { AllAnswersWindow } from "./AllAnswersWindow";
import { AnswersStats, AnswersStatsSkeleton } from "./AnswersStats";
import { answeredOnly, remindableCount } from "./answersMath";
import { PeopleView } from "./PeopleView";
import { PersonAnswersWindow } from "./PersonAnswersWindow";
import { QuestionCard } from "./QuestionCard";

type Tab = "summary" | "people";

const BackLink: React.FC = () => {
  const t = useTranslations("formsAnswers.answers");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild variant="ghost" size="icon-sm" className="text-tertiary">
          <Link href="/forms/sent" aria-label={t("back")}>
            <Icon icon={ArrowLeft01Icon} />
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{t("back")}</TooltipContent>
    </Tooltip>
  );
};

/** "Team pulse · December" when the same form went out more than once, as Sent names it. */
const useSendingTitle = (sending: Sending | undefined): string => {
  const t = useTranslations("forms");
  const locale = useDisplayLocale();
  if (!sending) return "";
  const { row } = sending;
  if (!row.repeated) return row.name;
  const month = new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(row.sentAt));
  return t("sendingName", { name: row.name, month });
};

/**
 * One sending's answers: the four numbers, then Summary (a card per question) and People (who answered). Anonymous
 * sendings name nobody beside an answer, and show nothing until enough people have answered.
 */
export const AnswersContainer: React.FC<{ sendingId: string }> = ({ sendingId }) => {
  const t = useTranslations("formsAnswers");
  const tForms = useTranslations("forms");
  const tCommon = useTranslations("common");
  const mayChange = useMayChange("FORMS.FORM");
  const invalidate = useInvalidateForms();

  const sending = useSending(sendingId);
  const canEdit = mayChange(sending.data?.row.sentBy);
  const mayRead = sending.data?.mayRead === true;
  const summary = useSendingSummary(sendingId, mayRead);
  const people = useSendingPeople(sendingId, mayRead);
  const title = useSendingTitle(sending.data);

  const [tab, setTab] = React.useState<Tab>("summary");
  const [openQuestion, setOpenQuestion] = React.useState<QuestionSummary | null>(null);
  const [openRecipient, setOpenRecipient] = React.useState<string | null>(null);
  const [reminding, setReminding] = React.useState<ReadonlySet<string>>(new Set());
  const [remindingAll, setRemindingAll] = React.useState(false);
  const [downloading, setDownloading] = React.useState(false);
  const personAnswers = usePersonAnswers(sendingId, openRecipient);

  const answered = answeredOnly(people.data ?? []);
  const pagerIndex = answered.findIndex((p) => p.recipientId === openRecipient);

  // Below every hook: an early return above one would change how many run.
  if (sending.error) {
    return (
      <div className="flex flex-col gap-6">
        <BackLink />
        <ErrorState
          error={sending.error}
          title={t("answers.error.title")}
          message={t("answers.error.description")}
          onRetry={() => void sending.refetch()}
        />
      </div>
    );
  }

  if (sending.isLoading || !sending.data) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <div className="flex items-center gap-3">
          <BackLink />
          <Skeleton className="size-9" />
          <Skeleton className="h-7 w-64" />
        </div>
        <AnswersStatsSkeleton />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 w-full rounded-report" />
          ))}
        </div>
      </div>
    );
  }

  const data = sending.data;
  const { row } = data;

  if (!data.mayRead) {
    return (
      <div className="flex flex-col gap-6">
        <BackLink />
        <EmptyState
          scene="policies"
          title={tForms("noAccess.title")}
          description={tForms("noAccess.description")}
          action={
            <Button asChild variant="secondary">
              <Link href="/dashboard">{tCommon("actions.goHome")}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const remindCount = remindableCount(data);
  const heldBack = summary.data?.heldBack === true;

  const remind = async (single: SendingPerson | null) => {
    const userIds = single?.person ? [single.person.id] : null;
    const reached = single ? [single] : (people.data ?? []).filter((p) => p.remindable);
    const count = single ? 1 : remindCount;
    const only = count === 1 ? firstNameOf(reached[0]?.person) : null;
    setReminding(new Set(reached.map((p) => p.person?.id).filter((x): x is string => Boolean(x))));
    setRemindingAll(!single);
    try {
      await holdWithUndo({
        kind: "FORM_REMIND",
        targetId: sendingId,
        payload: { userIds },
        message: only ? tForms("sent.remindedOne", { name: only }) : tForms("sent.remindedMany", { count }),
        invalidate,
      });
    } finally {
      setReminding(new Set());
      setRemindingAll(false);
    }
  };

  const download = async () => {
    setDownloading(true);
    try {
      await triggerExportDownload(`/forms/sendings/${sendingId}/export`, "xlsx");
    } catch {
      // Shown by the download itself.
    } finally {
      setDownloading(false);
    }
  };

  const noAnswers = row.answered === 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <BackLink />
        <FormIconTile colour={row.look.colour} icon={row.look.icon} />
        <h1 className="min-w-0 truncate text-form-title text-primary" title={title}>
          {title}
        </h1>
        {row.anonymous && <TagChip color="gray">{t("answers.anonymous")}</TagChip>}
        <div className="ml-auto flex items-center gap-2">
          {canEdit && remindCount > 0 && (
            <Button type="button" variant="secondary" loading={remindingAll} onClick={() => void remind(null)}>
              <Icon icon={Notification03Icon} size="sm" />
              {tForms("sent.menu.remind", { count: remindCount })}
            </Button>
          )}
          {!heldBack && !noAnswers && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button type="button" variant="secondary" size="icon" aria-label={t("answers.download")} loading={downloading} onClick={() => void download()}>
                  {!downloading && <Icon icon={Download04Icon} size="sm" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t("answers.download")}</TooltipContent>
            </Tooltip>
          )}
        </div>
      </header>

      <AnswersStats sending={data} />

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="w-full">
        <TabsList>
          <TabsTrigger value="summary">{t("answers.tabs.summary")}</TabsTrigger>
          <TabsTrigger value="people" className="flex items-center gap-1.5">
            {t("answers.tabs.people")}
            <span className="font-normal tabular-nums opacity-80">{row.recipients}</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {tab === "summary" ? (
        summary.error ? (
          <ErrorState error={summary.error} title={t("answers.error.title")} message={t("answers.error.description")} onRetry={() => void summary.refetch()} />
        ) : summary.isLoading || !summary.data ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 w-full rounded-report" />
            ))}
          </div>
        ) : noAnswers ? (
          <EmptyState scene="forms" title={t("answers.empty.title")} description={t("answers.empty.description")} />
        ) : summary.data.heldBack ? (
          <EmptyState scene="forms" title={t("answers.heldBack.title")} description={t("answers.heldBack.description", { minimum: summary.data.minimum, count: row.answered })} />
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
            {summary.data.questions.map((q) => (
              <QuestionCard key={q.questionId} q={q} sendingId={sendingId} onSeeAll={() => setOpenQuestion(q)} />
            ))}
          </div>
        )
      ) : (
        <PeopleView
          people={people.data}
          isLoading={people.isLoading}
          error={people.error}
          onRetry={() => void people.refetch()}
          anonymous={row.anonymous}
          canRemind={canEdit && !row.closedAt}
          reminding={reminding}
          onRemind={(p) => void remind(p)}
          onSeeAnswers={(p) => setOpenRecipient(p.recipientId)}
        />
      )}

      <AllAnswersWindow sendingId={sendingId} question={openQuestion} anonymous={row.anonymous} onClose={() => setOpenQuestion(null)} />

      {!row.anonymous && (
        <PersonAnswersWindow
          open={openRecipient !== null}
          onOpenChange={(open) => !open && setOpenRecipient(null)}
          data={personAnswers.data}
          isLoading={personAnswers.isLoading}
          error={personAnswers.error}
          onRetry={() => void personAnswers.refetch()}
          sendingId={sendingId}
          title={title}
          pager={
            pagerIndex >= 0
              ? {
                  index: pagerIndex,
                  count: answered.length,
                  onPrevious: () => setOpenRecipient(answered[pagerIndex - 1]?.recipientId ?? openRecipient),
                  onNext: () => setOpenRecipient(answered[pagerIndex + 1]?.recipientId ?? openRecipient),
                }
              : undefined
          }
        />
      )}
    </div>
  );
};
