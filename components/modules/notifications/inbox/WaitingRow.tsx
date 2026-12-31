"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CancelCircleIcon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { useChangeLine } from "@/components/modules/waiting/hooks/useChangeLine";
import { finishFields, hrefOf } from "@/components/modules/waiting/lib/cards";
import { DeclineChangeDialog } from "@/components/modules/profileChanges";
import { DeclineLeaveDialog } from "@/components/modules/timeOff/DeclineLeaveDialog";
import { FinishProfileWindow } from "@/components/modules/organization/modules/profile/components/DetailsRequest";
import { useLeaveRequestHref } from "@/components/modules/timeOff/lib/useLeaveRequestHref";
import { cn } from "@/lib/cn";
import { TestTag } from "./TestTag";
import type { RowAnswer, WaitingItem } from "./waitingItems";
import type { WaitingWords } from "./useWaitingWords";

/** On a phone every button of a row shares its width. */
const BUTTON = "max-md:h-10 max-md:flex-1 max-md:text-body";

const Answered: React.FC<{ tone: "good" | "bad"; children: React.ReactNode }> = ({ tone, children }) => (
  <span role="status" className={cn("flex items-center gap-1.5 text-label", tone === "good" ? "text-status-approved-text" : "text-danger-text")}>
    <Icon icon={tone === "good" ? CheckmarkCircle02Icon : CancelCircleIcon} size="sm" />
    {children}
  </span>
);

/** One thing that waits on the reader: who and what, when, and its answer. The row itself opens what it is about. */
export const WaitingRow: React.FC<{
  item: WaitingItem;
  words: WaitingWords;
  answer: RowAnswer | null;
  onApprove: () => void;
  onMarkDone: () => void;
  onDeclined: () => void;
  onClear: () => void;
}> = ({ item, words, answer, onApprove, onMarkDone, onDeclined, onClear }) => {
  const t = useTranslations("notifications");
  const tHome = useTranslations("home");
  const leaveHref = useLeaveRequestHref();
  const changeLine = useChangeLine();
  const [declining, setDeclining] = React.useState(false);
  const [finishing, setFinishing] = React.useState(false);
  const { card, request } = item;
  const { face, icon, title, action } = words;
  const href = hrefOf(card, leaveHref);
  const opener = "outline-none after:absolute after:inset-0 after:rounded-waiting-row focus-visible:after:shadow-focus";

  const decline =
    card.kind === "TIME_OFF" || card.kind === "PROFILE_CHANGE" ? (
      <Button type="button" variant="secondary" size="sm" className={BUTTON} disabled={answer?.how === "sending"} onClick={() => setDeclining(true)}>
        {t("waiting.decline")}
      </Button>
    ) : (
      // A cancellation and a flow's approval are declined where the whole of them is read.
      <Button asChild variant="secondary" size="sm" className={BUTTON}>
        <Link href={href}>{t("waiting.decline")}</Link>
      </Button>
    );

  let end: React.ReactNode;
  if (answer?.how === "approved") end = <Answered tone="good">{t("waiting.approved")}</Answered>;
  else if (answer?.how === "done") end = <Answered tone="good">{t("waiting.done")}</Answered>;
  else if (answer?.how === "declined") end = <Answered tone="bad">{t("waiting.declined")}</Answered>;
  else if (answer?.how === "gone") {
    end = <Button type="button" variant="secondary" size="sm" className={BUTTON} onClick={onClear}>{t("inbox.clear")}</Button>;
  } else if (action.kind === "decide") {
    end = (
      <>
        {decline}
        <Button type="button" variant="approve" size="sm" className={BUTTON} loading={answer?.how === "sending"} onClick={onApprove}>
          {action.against ? t("waiting.approveAnyway") : t("waiting.approve")}
        </Button>
      </>
    );
  } else if (action.kind === "tick") {
    end = <Button type="button" variant="secondary" size="sm" className={BUTTON} loading={answer?.how === "sending"} onClick={onMarkDone}>{t("waiting.markDone")}</Button>;
  } else if (action.kind === "finish") {
    end = <Button type="button" variant="secondary" size="sm" className={BUTTON} onClick={() => setFinishing(true)}>{action.label}</Button>;
  } else {
    end = <Button asChild variant="secondary" size="sm" className={BUTTON}><Link href={href}>{action.label}</Link></Button>;
  }

  const next = answer?.how === "approved" ? request?.decidesNext : null;
  const detail = answer?.how === "gone" ? answer.text : words.detail;

  return (
    <li data-row={card.key} className="relative flex items-center gap-4 rounded-waiting-row bg-card px-4.5 py-4 max-md:flex-wrap max-md:gap-x-3 max-md:gap-y-3 max-md:p-3.5">
      {face ? (
        <PersonAvatar name={face.name} avatarUrl={face.avatarUrl} size={44} className="max-md:size-10" />
      ) : (
        <span className="flex size-11 shrink-0 items-center justify-center rounded-update-row bg-accent-subtle text-accent-text max-md:size-10">
          <Icon icon={icon} size="md" />
        </span>
      )}
      <div className="min-w-0 flex-1 max-md:basis-0">
        <p className="text-status-line text-primary [overflow-wrap:anywhere]">
          {item.test && <TestTag />}
          {card.kind === "PROFILE" ? (
            <button type="button" className={cn("text-left", opener)} onClick={() => setFinishing(true)}>{title}</button>
          ) : (
            <Link href={href} className={opener}>{title}</Link>
          )}
        </p>
        {(detail || next) && (
          <p className="flex min-w-0 text-label font-normal text-tertiary">
            <span className={next ? "shrink-0" : "min-w-0 [overflow-wrap:anywhere]"}>{detail}</span>
            {next && (
              <span className="truncate whitespace-pre" title={next}>
                {" · "}{t("waiting.decidesNext", { name: next })}
              </span>
            )}
          </p>
        )}
      </div>
      <div className="relative z-10 flex shrink-0 items-center gap-2 max-md:w-full max-md:basis-full">{end}</div>

      {card.kind === "PROFILE" && finishing && (
        <FinishProfileWindow
          userId={card.userId}
          fields={finishFields(card.fields, tHome("waitingOnYou.profile.emergencyContact"))}
          onCloseAction={() => setFinishing(false)}
        />
      )}
      {card.kind === "PROFILE_CHANGE" && declining && (
        <DeclineChangeDialog
          userId={card.change.person.id}
          firstName={card.change.firstName}
          what={card.change.what}
          value={changeLine(card.change)}
          ids={card.change.fields.map((f) => f.id)}
          onClose={() => setDeclining(false)}
          onDeclined={onDeclined}
        />
      )}
      {card.kind === "TIME_OFF" && (
        <DeclineLeaveDialog
          target={declining
            ? {
                requestId: card.request.id,
                version: card.request.version,
                startDate: card.request.startDate,
                endDate: card.request.endDate,
                startPart: card.request.startPart,
                endPart: card.request.endPart,
                fromHour: card.request.fromHour,
                toHour: card.request.toHour,
                policyName: request?.policyName,
                firstName: request?.firstName ?? request?.person?.name,
              }
            : null}
          onClose={() => setDeclining(false)}
          onDeclined={onDeclined}
        />
      )}
    </li>
  );
};
