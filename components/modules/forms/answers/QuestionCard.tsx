"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { StarIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { useDisplayLocale } from "@/lib/date";
import { cn } from "@/lib/cn";
import { SCALE_POINTS, type AnswerCount, type QuestionSummary } from "@/models/forms";
import { cardKind, isFileAnswer, isYesNo, percent } from "./answersMath";
import { FileLink, Quote, useAnswerText } from "./AnswerValue";
import { formatPercent } from "@/lib/formatPercent";

/** The Reports chart card: no frame, the soft shadow, the large radius. */
const CARD = "flex flex-col gap-5 rounded-report bg-card px-6 pt-[22px] pb-5 shadow-report";
/** The tallest scale column, in px; the others are drawn to it. */
const SCALE_HEIGHT = 120;
const COLUMN_WIDTH = 64;
const DONUT = 132;
const RING = 16;
const STAR = 24;
/** The glyph's outline, drawn again inside a clip so a star can be filled only part of the way. */
const STAR_PATH = (StarIcon as unknown as [string, { d: string }][])[0][1].d;

/** A column with the top corners rounder than the bottom ones, as Reports' bars. */
const columnPath = (w: number, h: number): string => {
  const top = Math.min(10, w / 2, h);
  const bottom = Math.min(4, Math.max(0, h - top));
  return [
    `M0 ${top}`,
    `Q0 0 ${top} 0`,
    `H${w - top}`,
    `Q${w} 0 ${w} ${top}`,
    `V${h - bottom}`,
    `Q${w} ${h} ${w - bottom} ${h}`,
    `H${bottom}`,
    `Q0 ${h} 0 ${h - bottom}`,
    "Z",
  ].join(" ");
};

const useAverage = () => {
  const locale = useDisplayLocale();
  return (value: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
};

const Big: React.FC<{ value: number | null; caption: string }> = ({ value, caption }) => {
  const write = useAverage();
  return (
    <div className="flex shrink-0 flex-col">
      <b className="text-form-average text-accent">{value === null ? "—" : write(value)}</b>
      <span className="text-label font-normal text-tertiary">{caption}</span>
    </div>
  );
};

/** How much of the star at `index` (0-based) an average fills: 3.8 fills three and 80 % of the fourth. */
export const starFill = (average: number, index: number): number => Math.min(1, Math.max(0, average - index));

const Star: React.FC<{ fill: number }> = ({ fill }) => (
  <svg width={STAR} height={STAR} viewBox="0 0 24 24" aria-hidden className="block shrink-0 text-primary">
    {/* A nested svg clips what falls outside it: the filled glyph shows only as far as the average reaches. */}
    {fill > 0 && (
      <svg width={24 * fill} height={24} viewBox={`0 0 ${24 * fill} 24`}>
        <path d={STAR_PATH} className="fill-current" />
      </svg>
    )}
    <path d={STAR_PATH} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const StarsAverage: React.FC<{ value: number | null }> = ({ value }) => {
  const t = useTranslations("formsAnswers");
  const write = useAverage();
  return (
    <div className="flex shrink-0 flex-col gap-2">
      <b className="text-form-average text-accent">{value === null ? "—" : write(value)}</b>
      <div className="flex gap-1" role="img" aria-label={t("answers.card.starsLabel", { average: value === null ? "—" : write(value), max: SCALE_POINTS })}>
        {Array.from({ length: SCALE_POINTS }, (_, i) => (
          <Star key={i} fill={value === null ? 0 : starFill(value, i)} />
        ))}
      </div>
      <span className="text-label font-normal text-tertiary">{t("answers.card.averageOf", { max: SCALE_POINTS })}</span>
    </div>
  );
};

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Quote className="flex items-center gap-1.5">
    <span>{label}</span>
    <b className="font-semibold">{value}</b>
  </Quote>
);

const ScaleColumns: React.FC<{ counts: AnswerCount[]; stars: boolean }> = ({ counts, stars }) => {
  const t = useTranslations("formsAnswers");
  const top = Math.max(0, ...counts.map((c) => c.count));
  return (
    <div className="flex flex-1 items-end gap-4">
      {Array.from({ length: SCALE_POINTS }, (_, i) => counts[i] ?? { answer: String(i + 1), count: 0 }).map((c) => {
        const height = top > 0 ? Math.max(4, Math.round((c.count / top) * SCALE_HEIGHT)) : 4;
        return (
          <div key={c.answer} className="flex flex-1 flex-col items-center gap-1.5" aria-label={t("answers.card.scaleLabel", { point: c.answer, count: c.count })}>
            <span className="text-label font-semibold text-primary tabular-nums">{c.count}</span>
            <svg width={COLUMN_WIDTH} height={height} aria-hidden className="block max-w-full">
              <path d={columnPath(COLUMN_WIDTH, height)} className={top > 0 && c.count === top ? "fill-accent" : "fill-divider"} />
            </svg>
            <span className="flex items-center gap-[3px] text-label font-normal text-tertiary">
              {c.answer}
              {stars && <Icon icon={StarIcon} className="size-3" />}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/** Yes against No: a ring with Yes's share in the middle, Yes in the accent and No in grey. */
const YesNoDonut: React.FC<{ counts: AnswerCount[]; whole: number }> = ({ counts, whole }) => {
  const t = useTranslations("forms");
  const tAnswers = useTranslations("formsAnswers");
  const sum = counts.reduce((s, c) => s + c.count, 0);
  const yes = counts.find((c) => c.answer === "YES")?.count ?? 0;
  const yesShare = sum > 0 ? yes / sum : 0;
  const r = (DONUT - RING) / 2;
  const circumference = 2 * Math.PI * r;
  const name = (answer: string) => (answer === "YES" ? t("yes") : t("no"));
  return (
    <div className="flex items-center gap-10">
      <div className="relative shrink-0">
        <svg width={DONUT} height={DONUT} viewBox={`0 0 ${DONUT} ${DONUT}`} className="block -rotate-90" aria-hidden>
          <circle cx={DONUT / 2} cy={DONUT / 2} r={r} fill="none" strokeWidth={RING} className="stroke-divider" />
          {yesShare > 0 && (
            <circle
              data-part="yes"
              cx={DONUT / 2}
              cy={DONUT / 2}
              r={r}
              fill="none"
              strokeWidth={RING}
              strokeDasharray={`${Math.max(0, yesShare * circumference - (yesShare < 1 ? 2 : 0))} ${circumference}`}
              className="stroke-accent"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <b className="text-report-section text-primary">{tAnswers("answers.card.donutCentre", { share: percent(yes, sum) })}</b>
          <span className="text-hint text-tertiary">{t("yes")}</span>
        </div>
      </div>
      <ul className="flex min-w-0 flex-1 flex-col divide-y divide-divider">
        {counts.map((c) => (
          <li key={c.answer} className="flex items-center gap-3 py-2.5 text-body first:pt-0 last:pb-0">
            <span aria-hidden className={cn("size-2.5 shrink-0 rounded-glyph", c.answer === "YES" ? "bg-accent" : "bg-divider")} />
            <span className="min-w-0 flex-1 truncate text-primary">{name(c.answer)}</span>
            <span className="font-semibold text-primary tabular-nums">{c.count}</span>
            <span className="w-12 text-right text-label font-normal text-tertiary tabular-nums">{formatPercent(percent(c.count, whole))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** The options of a choice or profile field question, as horizontal bars; the most chosen one in the accent. */
const Bars: React.FC<{ counts: AnswerCount[]; whole: number }> = ({ counts, whole }) => {
  const top = Math.max(0, ...counts.map((c) => c.count));
  return (
    <ul className="flex flex-col gap-3.5">
      {counts.map((c) => {
        const share = percent(c.count, whole);
        return (
          <li key={c.answer} className="flex items-center gap-3 text-body">
            <span className="w-[72px] shrink-0 truncate text-primary" title={c.answer}>
              {c.answer}
            </span>
            <svg width="100%" height="16" aria-hidden className="block min-w-0 flex-1 rounded-tag bg-mist">
              {c.count > 0 && <rect width={`${share}%`} height="16" rx="6" className={c.count === top ? "fill-accent" : "fill-divider"} />}
            </svg>
            <span className="w-7 shrink-0 text-right font-semibold text-primary tabular-nums">{c.count}</span>
            <span className="w-10 shrink-0 text-right text-label font-normal text-tertiary tabular-nums">{formatPercent(share)}</span>
          </li>
        );
      })}
    </ul>
  );
};

/** One question's totals on the Summary tab, drawn by what the question asks. */
export const QuestionCard: React.FC<{ q: QuestionSummary; sendingId: string; onSeeAll: () => void }> = ({ q, sendingId, onSeeAll }) => {
  const t = useTranslations("formsAnswers");
  const tForms = useTranslations("forms");
  const text = useAnswerText();
  const kind = cardKind(q);
  const stars = q.type === "SCALE" && q.scaleStyle === "STARS";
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
          {stars ? <StarsAverage value={q.average} /> : <Big value={q.average} caption={t("answers.card.averageOf", { max: SCALE_POINTS })} />}
        </div>
        <ScaleColumns counts={q.counts ?? []} stars={stars} />
      </div>
    );
  } else if (kind === "SHARES") {
    const counts = q.counts ?? [];
    body = isYesNo(counts) ? <YesNoDonut counts={counts} whole={q.answers} /> : <Bars counts={counts} whole={q.answers} />;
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
        <h3 className="text-report-title break-words text-primary">{q.label}</h3>
        <span className="text-hint text-tertiary">
          {t("answers.card.meta", { type: stars ? t("answers.card.stars") : tForms(`questionType.${q.type}`), count: q.answers })}
        </span>
      </header>
      {body}
      {seeAll}
    </section>
  );
};
