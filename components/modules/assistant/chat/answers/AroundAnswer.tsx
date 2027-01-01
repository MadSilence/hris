"use client";

import { errorCodes } from "@/lib/errors/codes";
import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  AiMagicIcon,
  Analytics01Icon,
  ArrowRight02Icon,
  Building03Icon,
  Calendar03Icon,
  Clock01Icon,
  CheckListIcon,
  File01Icon,
  HierarchySquare02Icon,
  InboxIcon,
  InformationCircleIcon,
  Money03Icon,
  Settings01Icon,
  StarIcon,
  Task01Icon,
  Tick02Icon,
  UserMultipleIcon,
  UserShield01Icon,
  WorkflowSquare03Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { NodRing } from "@/components/desact/nod";
import { messageForCode } from "@/lib/errors/errorMessages";
import { useShortDates, useTimeFormatter } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { DataBlock, PageKey } from "@/models/assistant";
import { limitLiftsAt, type LimitReached } from "../../seam/noddoAssistant";
import { AnswerCard, Face } from "./AnswerCard";
import { useAnswerWords } from "./useAnswerWords";

const PAGE_ICONS: Record<PageKey, Parameters<typeof Icon>[0]["icon"]> = {
  people: UserMultipleIcon,
  orgChart: HierarchySquare02Icon,
  calendar: Calendar03Icon,
  myTimeOff: Calendar03Icon,
  tasks: Task01Icon,
  inbox: InboxIcon,
  reports: Analytics01Icon,
  documents: File01Icon,
  agents: AiMagicIcon,
  hub: Building03Icon,
  handbook: Building03Icon,
  hubPosts: Building03Icon,
  attendance: Clock01Icon,
  salary: Money03Icon,
  processes: WorkflowSquare03Icon,
  reviews: StarIcon,
  forms: CheckListIcon,
  person: UserMultipleIcon,
  roles: UserShield01Icon,
  role: UserShield01Icon,
  settings: Settings01Icon,
  setting: Settings01Icon,
};

/** "Take me there": the page, the view it opens with, and Go. */
export const PageCard: React.FC<{ block: Extract<DataBlock, { kind: "page" }>; onNavigate?: () => void }> = ({ block, onNavigate }) => {
  const t = useTranslations("assistant.answers.page");
  const { pageName } = useAnswerWords();
  const year = new Date().getFullYear();
  return (
    <AnswerCard>
      <div className="flex items-center gap-3">
        <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-popover bg-accent-subtle text-accent-text">
          <Icon icon={PAGE_ICONS[block.page]} size="md" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body font-semibold text-primary">{pageName(block)}</span>
          <span className="truncate text-label font-normal text-tertiary">{t(`section.${block.page}`)}</span>
        </span>
        <Button asChild size="sm" className="shrink-0 gap-1.5">
          <Link href={block.href} onClick={onNavigate}>
            {t("go")}
            <Icon icon={ArrowRight02Icon} size="sm" />
          </Link>
        </Button>
      </div>
      {block.view && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="inline-flex h-6 items-center rounded-tag bg-mist px-2 text-hint text-secondary">
            {t(`view.${block.view}`, { year })}
          </span>
        </div>
      )}
    </AnswerCard>
  );
};

/** Asking back: two or three answers; a press sends the words as the person's next question. */
export const ChoiceButtons: React.FC<{ block: Extract<DataBlock, { kind: "choices" }>; onChoose: (text: string) => void; disabled?: boolean }> = ({
  block,
  onChoose,
  disabled,
}) => (
  <div className="flex flex-wrap gap-2">
    {block.choices.map((choice) => (
      <Button
        key={choice.label}
        type="button"
        variant="secondary"
        size="sm"
        disabled={disabled}
        className={cn("max-w-full gap-1.5", choice.person && "pl-1.5")}
        onClick={() => onChoose(choice.label)}
      >
        {choice.person && <Face name={choice.label} className="size-5" />}
        <span className="truncate">{choice.label}</span>
      </Button>
    ))}
  </div>
);

export type WorkingStepView = { line: string; done: string; finished: boolean };

/** What noddo is doing: the current step nods; the steps before it are ticked off in grey. */
export const WorkingSteps: React.FC<{ steps: WorkingStepView[]; fallback: string }> = ({ steps, fallback }) => {
  const shown = steps.length > 0 ? steps : [{ line: fallback, done: fallback, finished: false }];
  return (
    <ol className="flex flex-col gap-2.5" aria-live="polite">
      {shown.map((step, i) => (
        <li key={`${step.line}-${i}`} className={cn("flex items-center gap-2.5 text-body", step.finished ? "text-tertiary" : "text-secondary")}>
          {step.finished ? (
            <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-tertiary" />
          ) : (
            <NodRing size="sm" label="" />
          )}
          {step.finished ? step.done : step.line}
        </li>
      ))}
    </ol>
  );
};

/**
 * A limit reached: when the person can ask again, in a calm grey note above the field. The moment is the server's —
 * the start of the company's next day or of the next monthly pool — shown on the reader's clock. Nothing is disabled:
 * the field stays, and asking again shows the same note.
 */
export const LimitNote: React.FC<{ limit: LimitReached; className?: string }> = ({ limit, className }) => {
  const t = useTranslations("assistant.answers.limit");
  const dates = useShortDates();
  const time = useTimeFormatter();
  const at = limitLiftsAt(limit);
  let text: string;
  if (limit.code === errorCodes.assistant.HOURLY_LIMIT) text = t("hour");
  else if (limit.code === errorCodes.assistant.DAILY_LIMIT && at !== null) {
    text = t("day", { time: time(new Date(at)), hours: Math.max(1, Math.ceil((at - Date.now()) / 3_600_000)) });
  } else if (limit.code === errorCodes.assistant.PERSONAL_LIMIT && at !== null) text = t("share", { date: dates.date(new Date(at).toISOString(), { weekday: true }) });
  else if (limit.code === errorCodes.assistant.BUDGET_SPENT && at !== null) text = t("budget", { date: dates.date(new Date(at).toISOString(), { weekday: true }) });
  else text = messageForCode(limit.code, undefined, limit.params);
  return (
    <p role="status" className={cn("flex items-start gap-2 rounded-popover bg-mist px-3 py-2.5 text-label font-normal text-secondary", className)}>
      <Icon icon={Clock01Icon} size="sm" className="mt-px shrink-0 text-tertiary" />
      {text}
    </p>
  );
};

/** What the answer could not check, under it in one quiet line. */
export const PartialLine: React.FC<{ text: string }> = ({ text }) => (
  <p className="flex items-start gap-2 text-label font-normal text-secondary">
    <Icon icon={InformationCircleIcon} size="sm" className="mt-px shrink-0 text-tertiary" />
    {text}
  </p>
);
