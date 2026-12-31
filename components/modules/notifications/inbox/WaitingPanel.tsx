"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { LayersIcon, LeftToRightListBulletIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { Illustration } from "@/components/illustrations";
import { DecisionDeck } from "@/components/modules/waiting/components/DecisionDeck";
import type { useDeck } from "@/components/modules/waiting/hooks/useDeck";
import type { InboxView } from "@/api/modules/userSettings/dto";
import { MovingList } from "@/components/ui/ListMotion";
import { cn } from "@/lib/cn";
import { useRowAnswers } from "./useRowAnswers";
import { useWaitingWords } from "./useWaitingWords";
import { WaitingRow } from "./WaitingRow";
import { waitingCount, waitingItems, withAnswered } from "./waitingItems";

const VIEWS = [
  { value: "LIST", icon: LeftToRightListBulletIcon, label: "waiting.list" },
  { value: "STACK", icon: LayersIcon, label: "waiting.stack" },
] as const;

const ViewSwitch: React.FC<{ view: InboxView; onChange: (view: InboxView) => void }> = ({ view, onChange }) => {
  const t = useTranslations("notifications");
  return (
    <span role="group" aria-label={t("waiting.view")} className="ml-auto flex gap-0.5 rounded-pill bg-waiting-track p-[3px] max-md:hidden">
      {VIEWS.map(({ value, icon, label }) => (
        <Tooltip key={value}>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={t(label)}
              aria-pressed={view === value}
              onClick={() => onChange(value)}
              className={cn(
                "flex h-7 w-8.5 items-center justify-center rounded-pill outline-none focus-visible:shadow-focus",
                view === value ? "bg-card text-accent-text shadow-segment" : "text-tertiary hover:text-primary",
              )}
            >
              <Icon icon={icon} size="sm" />
            </button>
          </TooltipTrigger>
          <TooltipContent>{t(label)}</TooltipContent>
        </Tooltip>
      ))}
    </span>
  );
};

const Frame: React.FC<{ count?: number; aside?: React.ReactNode; children: React.ReactNode }> = ({ count, aside, children }) => {
  const t = useTranslations("notifications");
  return (
    <section aria-labelledby="waiting-on-you" className="flex min-w-0 flex-col rounded-widget bg-waiting-panel px-3 pt-5 pb-3 max-md:rounded-report max-md:px-2.5 max-md:pt-4 max-md:pb-2.5">
      <header className="flex min-h-8.5 items-center gap-2 px-3 pb-2 max-md:px-1.5">
        <h2 id="waiting-on-you" className="font-heading text-card-title text-primary">{t("waiting.title")}</h2>
        {count !== undefined && count > 0 && <span className="text-label font-normal text-tertiary">{count}</span>}
        {aside}
      </header>
      {children}
    </section>
  );
};

export const WaitingPanelSkeleton = () => (
  <Frame>
    <div className="flex flex-col gap-2" aria-busy="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex h-19 items-center gap-4 rounded-waiting-row bg-card px-4.5">
          <Skeleton className="size-11 shrink-0 rounded-pill" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-3/5" />
            <Skeleton className="h-3 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  </Frame>
);

/** What waits on the reader, as a list of rows answered in place or as the deck. A phone has the list alone. */
export const WaitingPanel: React.FC<{
  waiting: ReturnType<typeof useDeck>;
  view: InboxView;
  onView: (view: InboxView) => void;
  phone: boolean;
  /** Whether a row answered here is still shown: the page is not empty until it goes. */
  onAnswering: (answering: boolean) => void;
}> = ({ waiting, view, onView, phone, onAnswering }) => {
  const t = useTranslations("notifications");
  const wordsOf = useWaitingWords();
  const { deck, skip, answer, undo, refetch } = waiting;
  const { answers, approve, markDone, declined, clear } = useRowAnswers(refetch);
  const answering = answers.size > 0;
  React.useEffect(() => onAnswering(answering), [answering, onAnswering]);
  const items = waitingItems(deck, waiting.waiting);
  const rows = withAnswered(items, answers);

  if (rows.length === 0) {
    return (
      <Frame>
        <div className="flex min-h-[362px] flex-1 flex-col items-center justify-center px-6 pb-8 text-center">
          <Illustration scene="all-caught-up" size="s" />
          <p className="mt-3 text-card-title text-primary">{t("inbox.nothingWaiting.title")}</p>
          <p className="mt-1 text-body text-secondary">{t("inbox.nothingWaiting.line")}</p>
        </div>
      </Frame>
    );
  }

  const stack = view === "STACK" && !phone;
  return (
    <Frame count={waitingCount(items, answers)} aside={<ViewSwitch view={view} onChange={onView} />}>
      {stack ? (
        <div className="flex h-[300px] flex-col px-3 pb-3">
          {/* A card answered in the list a moment ago is not asked about again. */}
          <DecisionDeck deck={deck.filter((card) => !answers.has(card.key))} onSkip={skip} onAnswered={answer} onUndone={undo} />
        </div>
      ) : (
        <MovingList className="flex flex-col gap-2">
          {rows.map((item, at) => (
            <WaitingRow
              key={item.card.key}
              item={item}
              words={wordsOf(item)}
              answer={answers.get(item.card.key) ?? null}
              onApprove={() => void approve(item, at)}
              onMarkDone={() => void markDone(item, at)}
              onDeclined={() => declined(item, at)}
              onClear={() => clear(item)}
            />
          ))}
        </MovingList>
      )}
    </Frame>
  );
};
