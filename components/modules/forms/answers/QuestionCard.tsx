"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { useDisplayLocale } from "@/lib/date";
import { cn } from "@/lib/cn";
import { SCALE_POINTS, type AnswerCount, type QuestionSummary } from "@/models/forms";
import { cardKind, isFileAnswer, isYesNo, percent } from "./answersMath";
import { FileLink, Quote, useAnswerText } from "./AnswerValue";

const CARD = "flex flex-col gap-5 rounded-panel border border-divider bg-card p-6 shadow-card";
/** The tallest scale column, in px; the others are drawn to it. */
const SCALE_HEIGHT = 120;
const DONUT = 140;
const RING = 22;
/** The charts' palette, in the order Reports colours its series; past six it comes round again. */
const STROKES = ["stroke-chart-1", "stroke-chart-2", "stroke-chart-3", "stroke-chart-4", "stroke-chart-5", "stroke-chart-6"] as const;
const DOTS = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-chart-6"] as const;

const Big: React.FC<{ value: number | null; caption: string }> = ({ value, caption }) => {
  const locale = useDisplayLocale();
  return (
    <div className="flex shrink-0 flex-col gap-0.5">
      <b className="text-hero-s font-semibold text-accent-text tabular-nums">
        {value === null ? "—" : new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)}
      </b>
      <span className="text-label text-tertiary">{caption}</span>
    </div>
  );
};

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Quote className="flex items-center gap-1.5">
    <span>{label}</span>
    <b className="font-semibold">{value}</b>
  </Quote>
);

const ScaleColumns: React.FC<{ counts: AnswerCount[] }> = ({ counts }) => {
  const t = useTranslations("formsAnswers");
  const top = Math.max(0, ...counts.map((c) => c.count));
  return (
    <div className="flex flex-1 items-end gap-4">
      {Array.from({ length: SCALE_POINTS }, (_, i) => counts[i] ?? { answer: String(i + 1), count: 0 }).map((c) => {
        const height = top > 0 ? Math.max(4, Math.round((c.count / top) * SCALE_HEIGHT)) : 4;
        return (
          <div key={c.answer} className="flex flex-1 flex-col items-center gap-1.5" aria-label={t("answers.card.scaleLabel", { point: c.answer, count: c.count })}>
            <span className="text-label font-semibold text-primary tabular-nums">{c.count}</span>
            <svg width={64} height={height} aria-hidden className="block max-w-full">
              <rect width={64} height={height} rx={4} className={top > 0 && c.count === top ? "fill-accent" : "fill-divider"} />
            </svg>
            <span className="text-label text-tertiary">{c.answer}</span>
          </div>
        );
      })}
    </div>
  );
};

const Shares: React.FC<{ counts: AnswerCount[]; whole: number }> = ({ counts, whole }) => {
  const t = useTranslations("forms");
  const yesNo = isYesNo(counts);
  const name = (answer: string) => (yesNo ? (answer === "YES" ? t("yes") : t("no")) : answer);
  const sum = counts.reduce((s, c) => s + c.count, 0);
  const r = (DONUT - RING) / 2;
  const circumference = 2 * Math.PI * r;
  let start = 0;
  return (
    <div className="flex items-center gap-10">
      <svg width={DONUT} height={DONUT} viewBox={`0 0 ${DONUT} ${DONUT}`} className="block shrink-0 -rotate-90" aria-hidden>
        <circle cx={DONUT / 2} cy={DONUT / 2} r={r} fill="none" strokeWidth={RING} className="stroke-mist" />
        {counts.map((c, i) => {
          const share = sum > 0 ? c.count / sum : 0;
          const length = Math.max(0, share * circumference - (share > 0 && share < 1 ? 2 : 0));
          const offset = -start * circumference;
          start += share;
          return (
            <circle
              key={c.answer}
              cx={DONUT / 2}
              cy={DONUT / 2}
              r={r}
              fill="none"
              strokeWidth={RING}
              strokeDasharray={`${length} ${circumference}`}
              strokeDashoffset={offset}
              className={STROKES[i % STROKES.length]}
            />
          );
        })}
      </svg>
      <ul className="flex min-w-0 flex-1 flex-col gap-2.5">
        {counts.map((c, i) => (
          <li key={c.answer} className="flex items-center gap-2.5 text-body">
            <span aria-hidden className={cn("size-2.5 shrink-0 rounded-pill", DOTS[i % DOTS.length])} />
            <span className="min-w-0 flex-1 truncate text-primary">{name(c.answer)}</span>
            <span className="font-semibold text-primary tabular-nums">{c.count}</span>
            <span className="w-10 text-right text-tertiary tabular-nums">{percent(c.count, whole)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** One question's totals on the Summary tab, drawn by what the question asks. */
export const QuestionCard: React.FC<{ q: QuestionSummary; sendingId: string; onSeeAll: () => void }> = ({ q, sendingId, onSeeAll }) => {
  const t = useTranslations("formsAnswers");
  const tForms = useTranslations("forms");
  const text = useAnswerText();
  const kind = cardKind(q);
  const samples = q.samples ?? [];

  const seeAll = q.answers > 0 && kind !== "SCALE" && kind !== "SHARES" && (
    <Button type="button" variant="link" className="self-start text-label" onClick={onSeeAll}>
      {kind === "FILES" ? t("answers.card.seeAllFiles", { count: q.answers }) : t("answers.card.seeAll", { count: q.answers })}
    </Button>
  );

  let body: React.ReactNode;
  if (q.answers === 0) {
    body = <p className="text-body text-tertiary">{t("answers.card.none")}</p>;
  } else if (kind === "SCALE") {
    body = (
      <div className="flex items-end gap-10">
        <div className="pb-6">
          <Big value={q.average} caption={t("answers.card.averageOf", { max: SCALE_POINTS })} />
        </div>
        <ScaleColumns counts={q.counts ?? []} />
      </div>
    );
  } else if (kind === "SHARES") {
    body = <Shares counts={q.counts ?? []} whole={q.answers} />;
  } else if (kind === "NUMBER") {
    body = (
      <div className="flex items-start gap-10">
        <Big value={q.average} caption={t("answers.card.average")} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Row label={t("answers.card.lowest")} value={text(q.lowest)} />
          <Row label={t("answers.card.highest")} value={text(q.highest)} />
        </div>
      </div>
    );
  } else if (kind === "DATE") {
    body = (
      <div className="flex flex-col gap-2">
        <Row label={t("answers.card.earliest")} value={text(q.lowest)} />
        <Row label={t("answers.card.latest")} value={text(q.highest)} />
      </div>
    );
  } else {
    body = (
      <div className="flex flex-col gap-2">
        {samples.map((s, i) => (
          <Quote key={i}>{isFileAnswer(s.value) ? <FileLink file={s.value} sendingId={sendingId} /> : text(s.value)}</Quote>
        ))}
      </div>
    );
  }

  return (
    <section className={CARD} aria-label={q.label}>
      <header className="flex flex-col gap-1">
        <h3 className="text-section-title font-semibold break-words text-primary">{q.label}</h3>
        <span className="text-hint text-tertiary">
          {t("answers.card.meta", { type: tForms(`questionType.${q.type}`), count: q.answers })}
        </span>
      </header>
      {body}
      {seeAll}
    </section>
  );
};
