"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/desact/skeleton";
import { dateToISO, useShortDates } from "@/lib/date";
import type { Sending } from "@/models/forms";
import { dueWhen, percent } from "./answersMath";

const CELL = "flex min-w-0 flex-1 flex-col gap-0.5";
const KEY = "truncate text-hint text-tertiary";
/** The plaque over Reports' overview: no frame, the soft shadow, dividers that stop short of the edges. */
const PLAQUE = "flex flex-col gap-6 rounded-report bg-card py-4 pr-4 pl-6 shadow-report sm:flex-row sm:items-center";
const Divider: React.FC = () => <span aria-hidden className="hidden h-11 w-px shrink-0 bg-divider sm:block" />;

/** The four numbers on top: answered, waiting, due, sent to. */
export const AnswersStats: React.FC<{ sending: Sending }> = ({ sending }) => {
  const t = useTranslations("formsAnswers.answers.stats");
  const tForms = useTranslations("forms");
  const dates = useShortDates();
  const { row, waiting } = sending;
  const share = percent(row.answered, row.recipients);
  const today = dateToISO(new Date());

  let dueLine: string;
  if (row.closedAt) dueLine = t("closed", { date: dates.date(row.closedAt) });
  else if (!row.dueOn) dueLine = t("noDueLine");
  else {
    const when = dueWhen(row.dueOn, today);
    dueLine = when.kind === "inDays" ? t("inDays", { count: when.days }) : t(when.kind);
  }

  const to =
    row.to === "EVERYONE" ? tForms("sent.to.everyone") : row.to === "PERSON" && row.person ? row.person.name : row.label ?? t("group", { count: row.recipients });

  return (
    <div className={PLAQUE}>
      <div className={CELL}>
        <span className={KEY}>{t("answered")}</span>
        <div className="flex items-baseline gap-2">
          <b className="text-report-plaque text-primary">{row.answered}</b>
          <span className="text-hint text-tertiary">{t("of", { count: row.recipients })}</span>
          <em className="text-hint font-semibold text-accent not-italic tabular-nums">{share}%</em>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={share}
          aria-label={t("answered")}
          className="mt-1.5 h-1 w-full max-w-60 overflow-hidden rounded-pill bg-mist"
        >
          <svg width="100%" height="4" aria-hidden className="block">
            <rect width={`${share}%`} height="4" rx="2" className="fill-accent" />
          </svg>
        </div>
      </div>
      <Divider />
      <div className={CELL}>
        <span className={KEY}>{t("waiting")}</span>
        <div className="flex items-baseline gap-2">
          <b className="text-report-plaque text-primary">{waiting}</b>
          <span className="text-hint text-tertiary">{t("people", { count: waiting })}</span>
        </div>
      </div>
      <Divider />
      <div className={CELL}>
        <span className={KEY}>{t("due")}</span>
        <div className="flex min-w-0 items-baseline gap-2 py-1.5">
          <b className="truncate text-report-section font-medium text-primary">
            {row.dueOn ? dates.date(row.dueOn, { weekday: true }) : t("noDue")}
          </b>
          <span className="shrink-0 text-hint text-tertiary">{dueLine}</span>
        </div>
      </div>
      <Divider />
      <div className={CELL}>
        <span className={KEY}>{t("sentTo")}</span>
        <div className="flex min-w-0 items-baseline gap-2 py-1.5">
          <b className="truncate text-report-section font-medium text-primary" title={to}>
            {to}
          </b>
          <span className="shrink-0 text-hint text-tertiary">{t("sentOn", { date: dates.date(row.sentAt, { weekday: true }) })}</span>
        </div>
      </div>
    </div>
  );
};

export const AnswersStatsSkeleton: React.FC = () => (
  <div className={PLAQUE} aria-hidden>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className={CELL}>
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-9 w-28" />
      </div>
    ))}
  </div>
);
