"use client";

import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import { NamedFace } from "@/components/ui/NamedFace";
import {
  SmallFooter,
  TWO_LINE_ROW,
  WidgetCard,
  WidgetEmpty,
  WidgetError,
  WidgetLink,
  WidgetSkeleton,
} from "@/components/modules/home/components/WidgetCard";
import { DecisionDeck } from "@/components/modules/waiting/components/DecisionDeck";
import { useDecisionContext, usePolicyName } from "@/components/modules/waiting/hooks/useDecisionContext";
import { useDeck } from "@/components/modules/waiting/hooks/useDeck";
import { hrefOf, typeWord } from "@/components/modules/waiting/lib/cards";
import type { DeckCard } from "@/components/modules/waiting/lib/deck";
import { useLeaveRequestHref } from "@/components/modules/timeOff/lib/useLeaveRequestHref";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { hasPart } from "@/components/modules/timeOff/lib/dayParts";
import { useDisplayLocale, useShortDates } from "@/lib/date";
import { dayAmountArgs, type TimeOffRequest } from "@/models/timeOff";
import type { HomeWidgetProps } from "./catalogue";

const INBOX_HREF = "/inbox";

/**
 * What waits for the reader's answer; always shown, "All caught up" when nothing waits. Large is a deck: Approve
 * answers here (held on the server, with Undo), Decline opens the request with its reason field, Skip puts the card at
 * the back for this person.
 */
export const WaitingOnYouWidget: React.FC<HomeWidgetProps> = ({ size, preview }) => {
  const t = useTranslations("home");
  const { deck, skip, answer, undo, loading, error, refetch } = useDeck();
  const title = t("widgets.waitingOnYou.title");
  const inbox = size === "S" ? undefined : <WidgetLink href={INBOX_HREF}>{t("waitingOnYou.inbox")}</WidgetLink>;

  if (loading) {
    return (
      <WidgetCard title={title} size={size} aside={inbox}>
        <WidgetSkeleton number={size === "S"} rows={size === "S" ? 0 : 2} />
      </WidgetCard>
    );
  }
  if (error) {
    return (
      <WidgetCard title={title} size={size} aside={inbox}>
        <WidgetError size={size} message={t("card.couldNotLoad", { thing: "requests" })} onRetry={refetch} />
      </WidgetCard>
    );
  }
  if (deck.length === 0) {
    return (
      <WidgetCard title={title} size={size} aside={inbox}>
        <WidgetEmpty size={size} scene="all-caught-up" title={t("waitingOnYou.emptyTitle")} line={t("waitingOnYou.emptyLine")} />
      </WidgetCard>
    );
  }

  if (size === "S") {
    return (
      <WidgetCard title={title} size={size}>
        <SmallFooter value={deck.length} word={t("waitingOnYou.requests", { count: deck.length })} aside={<DeckFaces deck={deck} />} />
      </WidgetCard>
    );
  }

  if (size === "M") {
    return (
      <WidgetCard title={title} size={size} aside={inbox}>
        <p className="flex items-baseline gap-2 text-label leading-5 font-normal text-tertiary">
          {t.rich("waitingOnYou.needAnswer", {
            count: deck.length,
            b: (chunks) => <span className="font-semibold text-accent-text">{chunks}</span>,
          })}
        </p>
        <ul className="flex min-w-0 flex-col divide-y divide-divider">
          {deck.slice(0, 3).map((card) => (
            <DeckRow key={card.key} card={card} preview={preview} />
          ))}
        </ul>
        <Button asChild variant="approve" className="mt-auto w-full" tabIndex={preview ? -1 : undefined}>
          <Link href={INBOX_HREF}>{t("waitingOnYou.review", { count: deck.length })}</Link>
        </Button>
      </WidgetCard>
    );
  }

  return (
    <WidgetCard title={title} size={size} aside={inbox}>
      <DecisionDeck deck={deck} preview={preview} onSkip={skip} onAnswered={answer} onUndone={undo} />
    </WidgetCard>
  );
};

/** The Small one's faces: who is waiting, up to three. */
const DeckFaces: React.FC<{ deck: DeckCard[] }> = ({ deck }) => {
  const t = useTranslations("home");
  const leave = deck.filter((card): card is Extract<DeckCard, { request: TimeOffRequest }> => card.kind === "TIME_OFF" || card.kind === "CANCELLATION");
  return (
    <span className="flex -space-x-2">
      {leave.slice(0, 3).map((card) => (
        <FaceOf key={card.key} requestId={card.request.id} fallback={t("card.unnamed")} />
      ))}
    </span>
  );
};

const FaceOf: React.FC<{ requestId: string; fallback: string }> = ({ requestId, fallback }) => {
  const context = useDecisionContext(requestId);
  if (!context.data && context.isLoading) return <Skeleton className="size-7 shrink-0 rounded-pill ring-2 ring-card" />;
  return <NamedFace name={context.data?.requesterName ?? fallback} size={28} />;
};

/** A row of the Medium one: face, name, and what they want with its dates. */
const DeckRow: React.FC<{ card: DeckCard; preview?: boolean }> = ({ card, preview }) => {
  const t = useTranslations("home");
  const tTimeOff = useTranslations("timeOff");
  const dates = useShortDates();
  const spanText = useLeaveSpanText();
  const locale = useDisplayLocale();
  const leave = card.kind === "TIME_OFF" || card.kind === "CANCELLATION";
  const context = useDecisionContext(leave ? card.request.id : null);
  const policyName = usePolicyName(context.data);
  const leaveHref = useLeaveRequestHref();
  const name = leave
    ? context.data?.requesterName ?? t("card.unnamed")
    : card.kind === "AGREE"
        ? card.agreement.title
        : card.kind === "SIGN"
          ? card.envelope.title
          : card.kind === "HOURS"
            ? t("waitingOnYou.hours.title")
            : card.kind === "PROFILE"
              ? t("waitingOnYou.profile.title")
              : card.kind === "UNDELIVERED"
                ? card.sending.title
              : card.kind === "PROFILE_CHANGE"
                ? card.change.person.name ?? card.change.firstName
                : card.task.title;
  // "3 days vacation · 12–14 Nov" — the days, the leave type, then the dates ("today" for a day that is today).
  const type = leave ? typeWord(policyName, locale) : "";
  const line = leave
    ? t("waitingOnYou.rowLine", {
        cancel: card.kind === "CANCELLATION" ? "yes" : "no",
        days: tTimeOff(card.request.unit === "HOURS" ? "amount.hours" : "amount.days", dayAmountArgs(card.request.requestedAmount)),
        hasType: type ? "yes" : "no",
        type,
        dates: hasPart(spanOf(card.request))
          ? spanText(spanOf(card.request), { hideYear: true })
          : card.request.startDate === card.request.endDate
            ? dates.day(card.request.startDate, { lowercase: true, hideYear: true })
            : dates.range(card.request.startDate, card.request.endDate, { hideYear: true }),
      })
    : card.kind === "AGREE"
      ? t("waitingOnYou.kinds.agree")
      : card.kind === "SIGN"
        ? t("waitingOnYou.kinds.sign")
        : card.kind === "HOURS"
          ? t("waitingOnYou.hours.missing", { count: card.hours.days.length })
          : card.kind === "PROFILE"
            ? t("waitingOnYou.profile.fieldsLeft", { count: card.fields.length })
            : card.kind === "UNDELIVERED"
              ? t("waitingOnYou.undelivered.title", { count: card.sending.skipped })
            : card.kind === "PROFILE_CHANGE"
              ? t("waitingOnYou.profileChange.wants", { what: card.change.what })
              : t(`waitingOnYou.kinds.${card.kind === "AUTOMATION" ? "automation" : card.kind === "REVIEW" ? "review" : "task"}`);
  return (
    <li>
      <Link
        href={hrefOf(card, leaveHref)}
        tabIndex={preview ? -1 : undefined}
        className={TWO_LINE_ROW.row}
      >
        {/* While a leave's context loads its asker is unknown: a skeleton, never "Someone". */}
        {leave && !context.data ? (
          <>
            <Skeleton className="size-7 shrink-0 rounded-pill" />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5" aria-busy="true">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-40" />
            </span>
          </>
        ) : (
          <>
            <NamedFace name={name} size={28} />
            <span className="min-w-0 flex-1">
              <span className={TWO_LINE_ROW.name}>{name}</span>
              <span className={TWO_LINE_ROW.line}>{line}</span>
            </span>
          </>
        )}
      </Link>
    </li>
  );
};

