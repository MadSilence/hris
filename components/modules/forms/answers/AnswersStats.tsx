"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useShortDates, isoToday } from "@/lib/date";
import type { Sending } from "@/models/forms";
import { dueWhen, percent } from "./answersMath";
import { StatsPlaque } from "./StatsPlaque";

/** The four numbers on top: answered, waiting, due, sent to. */
export const AnswersStats: React.FC<{ sending: Sending }> = ({ sending }) => {
  const t = useTranslations("formsAnswers.answers.stats");
  const tForms = useTranslations("forms");
  const dates = useShortDates();
  const { row, waiting } = sending;
  const share = percent(row.answered, row.recipients);
  const today = isoToday();

  let dueLine: string;
  if (row.closedAt) dueLine = t("closed", { date: dates.date(row.closedAt) });
  else if (!row.dueOn) dueLine = t("noDue");
  else {
    const when = dueWhen(row.dueOn, today);
    dueLine = when.kind === "inDays" ? t("inDays", { count: when.days }) : t(when.kind);
  }

  const to =
    row.to === "EVERYONE" ? tForms("sent.to.everyone") : row.to === "PERSON" && row.person ? row.person.name : row.label ?? t("group", { count: row.recipients });

  return (
    <StatsPlaque
      done={{ label: t("answered"), count: row.answered, of: t("of", { count: row.recipients }), share }}
      waiting={{ label: t("waiting"), count: waiting, unit: t("people", { count: waiting }) }}
      due={{ label: t("due"), value: row.dueOn ? dates.date(row.dueOn, { weekday: true }) : "—", hint: dueLine }}
      to={{ label: t("sentTo"), value: to, hint: t("sentOn", { date: dates.date(row.sentAt, { weekday: true }) }) }}
    />
  );
};
