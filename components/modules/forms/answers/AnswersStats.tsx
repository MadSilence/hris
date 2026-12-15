"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/desact/skeleton";
import { dateToISO, useShortDates } from "@/lib/date";
import type { Sending } from "@/models/forms";
import { dueWhen, percent } from "./answersMath";

const BOX = "flex min-w-0 flex-col gap-2 px-6 py-5";
const KEY = "text-hint font-medium text-tertiary";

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
    <div className="grid grid-cols-1 divide-divider rounded-panel border border-divider bg-card shadow-card sm:grid-cols-[3fr_2fr_2fr_2fr] sm:divide-x">
      <div className={BOX}>
        <span className={KEY}>{t("answered")}</span>
        <div className="flex items-baseline gap-2 font-heading">
          <b className="text-number font-semibold text-primary tabular-nums">{row.answered}</b>
          <span className="text-body font-medium text-tertiary">{t("of", { count: row.recipients })}</span>
          <em className="text-body font-semibold text-accent-text not-italic tabular-nums">{share}%</em>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={share}
          aria-label={t("answered")}
          className="h-2 overflow-hidden rounded-pill bg-mist"
        >
          <svg width="100%" height="8" aria-hidden className="block">
            <rect width={`${share}%`} height="8" rx="4" className="fill-accent" />
          </svg>
        </div>
      </div>
      <div className={BOX}>
        <span className={KEY}>{t("waiting")}</span>
        <div className="flex items-baseline gap-2 font-heading">
          <b className="text-number font-semibold text-primary tabular-nums">{waiting}</b>
          <span className="text-body font-medium text-tertiary">{t("people", { count: waiting })}</span>
        </div>
      </div>
      <div className={BOX}>
        <span className={KEY}>{t("due")}</span>
        <div className="flex flex-col gap-0.5">
          <b className="truncate font-heading text-section-title font-semibold text-primary">
            {row.dueOn ? dates.date(row.dueOn, { weekday: true }) : t("noDue")}
          </b>
          <span className="text-label text-tertiary">{dueLine}</span>
        </div>
      </div>
      <div className={BOX}>
        <span className={KEY}>{t("sentTo")}</span>
        <div className="flex flex-col gap-0.5">
          <b className="truncate font-heading text-section-title font-semibold text-primary" title={to}>
            {to}
          </b>
          <span className="text-label text-tertiary">{t("sentOn", { date: dates.date(row.sentAt, { weekday: true }) })}</span>
        </div>
      </div>
    </div>
  );
};

export const AnswersStatsSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 rounded-panel border border-divider bg-card sm:grid-cols-[3fr_2fr_2fr_2fr]" aria-hidden>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className={BOX}>
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-9 w-28" />
      </div>
    ))}
  </div>
);
