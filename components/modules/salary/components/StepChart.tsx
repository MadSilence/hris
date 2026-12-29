"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { dateToISO, isoToDate, useDisplayLocale } from "@/lib/date";
import { useSalaryDate } from "../lib/useSalaryDate";
import { cn } from "@/lib/cn";
import { useMoney } from "../hideAmounts";
import { TrendArrow } from "./TrendArrow";
import { formatAxisMoneyTicks } from "../lib/money";
import {
  clearLabels,
  labelWidth,
  percentLabelPlacement,
  salaryAxis,
  scheduledLabelAnchor,
  scheduledLabelBox,
  visibleLabels,
  type ChartBox,
} from "../lib/chartAxis";

/** One step of the history: from its date, this amount; `percent` against the step before, none across currencies. */
export type StepPoint = {
  date: string;
  amount: number;
  currency: string;
  percent: number | null;
  scheduled?: boolean;
};

export type StepRange = "THREE_YEARS" | "ALL";

const HEIGHT = 207;
const M = { top: 26, right: 14, bottom: 30, left: 44 };
const DAY = 86_400_000;
const AMOUNT_W = 64;
/** The same with "an hour" after it. */
const HOURLY_AMOUNT_W = 100;
/** Room for "£4,170 scheduled · +1.7%" at 11 px semibold. */
const SCHEDULED_W = 150;
const DATE_W = 64;

const time = (iso: string) => isoToDate(iso).getTime();

/** The history is longer than three years: the switch "3 years · All" shows, opening on 3 years. */
export const spansMoreThanThreeYears = (points: StepPoint[], today: string): boolean =>
  points.length > 0 && time(today) - time(points[0].date) > 3 * 365.25 * DAY;

/**
 * Salary history as a step line — the amount holds until the next change. The axis is the person's own min and max
 * with room, never from zero ({@link salaryAxis}). Colliding labels are skipped; the current one always shows. The
 * scheduled changes continue dashed, a step each. **All** draws every step, amounts on the first and the current only, with a
 * tooltip. Hidden amounts keep the shape and lose every number.
 */
export function StepChart({
  points,
  today,
  range,
  hourly = false,
}: {
  points: StepPoint[];
  /** The company's today, `yyyy-MM-dd` — where "Now" stands. */
  today: string;
  range: StepRange;
  hourly?: boolean;
}) {
  const t = useTranslations("salary");
  const locale = useDisplayLocale();
  const formatDate = useSalaryDate();
  const { salary, percent, hidden } = useMoney();
  const amountOf = (p: StepPoint) => salary({ amount: p.amount, currency: p.currency, basis: hourly ? "HOUR" : "MONTH" });
  const amountWidth = hourly ? HOURLY_AMOUNT_W : AMOUNT_W;
  const gradientId = useId();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const model = useMemo(() => {
    const done = points.filter((p) => !p.scheduled);
    const ahead = points.filter((p) => p.scheduled);
    const nowT = time(today);
    const all = range === "ALL";
    const threeYearsAgo = nowT - 3 * 365.25 * DAY;
    // In 3 years the line starts at the left edge with the salary in force then.
    let shown = done;
    if (!all && done.length > 0 && time(done[0].date) < threeYearsAgo) {
      const before = done.filter((p) => time(p.date) <= threeYearsAgo);
      const inForce = before[before.length - 1];
      const startIso = dateToISO(new Date(threeYearsAgo));
      shown = [{ ...inForce, date: startIso, percent: null }, ...done.filter((p) => time(p.date) > threeYearsAgo)];
    }
    const startT = shown.length ? time(shown[0].date) : nowT;
    const endT = ahead.length ? Math.max(time(ahead[ahead.length - 1].date), nowT) + 45 * DAY : nowT;
    const axis = salaryAxis([...shown, ...ahead].map((p) => p.amount));
    return { shown, ahead, startT, endT, nowT, axis, all };
  }, [points, today, range]);

  const { shown, ahead, startT, endT, nowT, axis, all } = model;
  const innerW = width - M.left - M.right;
  const innerH = HEIGHT - M.top - M.bottom;
  const x = (tms: number) => M.left + ((tms - startT) / Math.max(endT - startT, DAY)) * innerW;
  const y = (amount: number) => M.top + (1 - (amount - axis.min) / Math.max(axis.max - axis.min, 1)) * innerH;

  if (shown.length === 0 && ahead.length === 0) return <div ref={boxRef} className="h-[207px]" />;
  // A first salary dated ahead has no line yet: only the dashed steps, from it.
  const first = shown[0] ?? ahead[0];
  const tickLabels = formatAxisMoneyTicks(axis.ticks, first.currency, locale);

  const xs = shown.map((p) => x(time(p.date)));
  const ys = shown.map((p) => y(p.amount));
  const nowX = x(nowT);
  const last = shown.length - 1;

  // The line: flat to the next change, then up (or down) to it; on to Now; the scheduled changes dashed beyond.
  let path = shown.length ? `M ${xs[0]} ${ys[0]}` : "";
  for (let i = 1; i < shown.length; i++) path += ` H ${xs[i]} V ${ys[i]}`;
  if (shown.length) path += ` H ${nowX}`;
  const area = shown.length ? `${path} V ${M.top + innerH} H ${xs[0]} Z` : "";
  const aheadXs = ahead.map((p) => x(time(p.date)));
  const aheadYs = ahead.map((p) => y(p.amount));
  let dashed = shown.length ? `M ${nowX} ${ys[last]}` : ahead.length ? `M ${aheadXs[0]} ${aheadYs[0]}` : "";
  ahead.forEach((_, i) => {
    if (shown.length || i > 0) dashed += ` H ${aheadXs[i]} V ${aheadYs[i]}`;
  });
  if (ahead.length) dashed += ` H ${width - M.right}`;

  // Labels: every change's amount above its dot (All: the first and the current only), colliding ones skipped.
  const amountByRule = all
    ? shown.map((_, i) => i === 0 || i === last)
    : visibleLabels(xs, amountWidth, last);
  const pctByRule = shown.map((p, i) => (all || p.percent === null ? null : percentLabelPlacement(xs, ys, i, ys[i] <= ys[i - 1])));
  const dotRadius = (i: number) => (all ? (i === last ? 3.5 : 2.5) : i === last ? 4.5 : 3.5);
  const amountText = shown.map((p) => amountOf(p));
  const pctText = shown.map((p) => (p.percent === null ? "" : p.percent < 0 ? percent(p.percent) : `+${percent(p.percent)}`));
  const amountBox = (i: number): ChartBox | null => {
    if (!amountByRule[i]) return null;
    const left = xs[i] + (i === 0 ? 8 : 6);
    const baseline = ys[i] - 9;
    return { left, right: left + labelWidth(amountText[i], 11), top: baseline - 9, bottom: baseline + 2 };
  };
  const pctBox = (i: number): ChartBox | null => {
    const at = pctByRule[i];
    if (!at) return null;
    const arrow = (shown[i].percent ?? 0) < 0 ? 11 : 0;
    return { left: at.x, right: at.x + arrow + labelWidth(pctText[i], 10), top: at.y - 8, bottom: at.y + 2 };
  };
  // The current amount and its change first, then the rest from the left; a label that would touch another or a dot
  // is left out rather than drawn over it.
  const order = shown.length ? [last, ...shown.map((_, i) => i).filter((i) => i !== last)] : [];
  const kept = clearLabels(
    order.flatMap((i) => [amountBox(i), pctBox(i)]),
    shown.map((_, i) => ({ left: xs[i] - dotRadius(i) - 1, right: xs[i] + dotRadius(i) + 1, top: ys[i] - dotRadius(i) - 1, bottom: ys[i] + dotRadius(i) + 1 })),
  );
  const amountShown = shown.map(() => false);
  const pctShown = shown.map(() => false);
  order.forEach((i, n) => {
    amountShown[i] = kept[2 * n];
    pctShown[i] = kept[2 * n + 1];
  });
  const pct = pctByRule.map((at, i) => (pctShown[i] ? at : null));
  const monthLabel = (iso: string) => {
    const d = isoToDate(iso);
    return new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" }).format(d).replace(/\.$/, "");
  };
  const ticksX: { x: number; label: string; key: string; accent?: boolean }[] = all
    ? yearTicks(startT, endT).map((yr) => ({ x: x(new Date(yr, 0, 1).getTime()), label: String(yr), key: `y${yr}` }))
    : shown.map((p, i) => ({ x: xs[i], label: monthLabel(p.date), key: p.date }));
  const nowTick = { x: nowX, label: t("history.now"), key: "now" };
  const aheadTicks = ahead.map((p, i) => ({ x: aheadXs[i], label: monthLabel(p.date), key: `ahead-${p.date}` }));
  const allTicks = [...ticksX, nowTick, ...aheadTicks];
  const dateShown = visibleLabels(allTicks.map((tk) => tk.x), DATE_W, ticksX.length);
  // Each change ahead is labelled at its dot when that clears the current amount and the labels placed before it.
  const aheadText = ahead.map((p) =>
    p.percent === null
      ? t("history.scheduledPointPlain", { amount: amountOf(p) })
      : t("history.scheduledPoint", {
          amount: amountOf(p),
          percent: p.percent < 0 ? percent(p.percent) : `+${percent(p.percent)}`,
        }),
  );
  const aheadAnchors: ("end" | "start" | null)[] = [];
  const placed: { left: number; right: number; y: number }[] = shown.length ? [{ left: xs[last] + 6, right: xs[last] + 6 + amountWidth, y: ys[last] - 9 }] : [];
  ahead.forEach((_, i) => {
    const dot = { x: aheadXs[i], y: aheadYs[i] - 10 };
    const anchor = shown.length === 0 && i === 0 ? "end" : scheduledLabelAnchor(dot, SCHEDULED_W, placed, width - M.right);
    aheadAnchors.push(anchor);
    if (anchor) placed.push(scheduledLabelBox(dot, SCHEDULED_W, anchor));
  });

  const hovered = all && hover !== null ? shown[hover] : null;
  const unit = (m: string) => (hourly ? t("history.tooltipHourly", { amount: m }) : t("history.tooltipAmount", { amount: m }));

  return (
    <div ref={boxRef} className="relative w-full">
      <svg
        role="img"
        aria-label={t("history.chartLabel", { from: formatDate(first.date), to: t("history.now") })}
        width={width}
        height={HEIGHT}
        className="block overflow-visible"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          if (!all || hidden) return;
          const box = e.currentTarget.getBoundingClientRect();
          const px = e.clientX - box.left;
          let best = 0;
          xs.forEach((v, i) => {
            if (Math.abs(v - px) < Math.abs(xs[best] - px)) best = i;
          });
          setHover(best);
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" className="[stop-color:var(--chart-1)]" stopOpacity={0.12} />
            <stop offset="100%" className="[stop-color:var(--chart-1)]" stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* The axis: gridlines as dashed hairlines, labels on the left; never from zero. */}
        {axis.ticks.map((v, i) => (
          <g key={v}>
            <line x1={M.left} x2={width - M.right} y1={y(v)} y2={y(v)} className="stroke-divider" strokeDasharray="3 3" />
            {hidden ? null : (
              <text x={M.left - 8} y={y(v)} dy="0.32em" textAnchor="end" fontSize={10} className="fill-tertiary">
                {tickLabels[i]}
              </text>
            )}
          </g>
        ))}

        {shown.length ? (
          <>
            <path d={area} fill={gradientFill(gradientId)} stroke="none" />
            <path d={path} fill="none" className="stroke-chart-1" strokeWidth={2} strokeLinejoin="round" />
          </>
        ) : null}
        {ahead.length ? (
          <>
            <line x1={nowX} x2={nowX} y1={M.top} y2={M.top + innerH} className="stroke-divider" strokeDasharray="2 3" />
            <path d={dashed} fill="none" className="stroke-chart-1" strokeWidth={1.5} strokeDasharray="4 3" />
            {ahead.map((p, i) => (
              <g key={`ahead-${p.date}`}>
                <circle cx={aheadXs[i]} cy={aheadYs[i]} r={4} className="fill-card stroke-chart-1" strokeWidth={1.5} strokeDasharray="2 2" />
                {hidden || aheadAnchors[i] === null ? null : (
                  <text
                    x={aheadAnchors[i] === "end" ? aheadXs[i] : aheadXs[i] + 6}
                    y={aheadYs[i] - 10}
                    textAnchor={aheadAnchors[i] ?? undefined}
                    fontSize={11}
                    className="fill-accent-text font-semibold"
                  >
                    {aheadText[i]}
                  </text>
                )}
              </g>
            ))}
          </>
        ) : null}

        {shown.map((p, i) => {
          const current = i === last;
          const r = dotRadius(i);
          return (
            <g key={`${p.date}-${i}`}>
              <circle
                cx={xs[i]}
                cy={ys[i]}
                r={r}
                className={cn(current ? "fill-chart-1" : "fill-card", "stroke-chart-1")}
                strokeWidth={1.5}
              />
              {!hidden && amountShown[i] ? (
                <text
                  x={xs[i] + (i === 0 ? 8 : 6)}
                  y={ys[i] - 9}
                  fontSize={11}
                  className={cn("font-semibold", current ? "fill-accent-text" : "fill-primary")}
                >
                  {amountText[i]}
                </text>
              ) : null}
              {!hidden && !all && p.percent !== null && pct[i] ? (
                p.percent < 0 ? (
                  // A fall is told by its arrow as well as its colour, which a red workspace turns grey.
                  <g className="text-chart-down">
                    <Icon icon={ArrowDown02Icon} size="sm" x={pct[i]!.x} y={pct[i]!.y - 9} className="size-2.5" strokeWidth={2.5} />
                    <text x={pct[i]!.x + 11} y={pct[i]!.y} fontSize={10} className="fill-chart-down font-semibold">
                      {percent(p.percent)}
                    </text>
                  </g>
                ) : (
                  <text x={pct[i]!.x} y={pct[i]!.y} fontSize={10} className="fill-accent-text font-semibold">
                    +{percent(p.percent)}
                  </text>
                )
              ) : null}
            </g>
          );
        })}

        {allTicks.map((tk, i) =>
          dateShown[i] ? (
            <text key={tk.key} x={tk.x} y={HEIGHT - 8} textAnchor="middle" fontSize={10} className="fill-tertiary">
              {tk.label}
            </text>
          ) : null,
        )}
      </svg>

      {hovered && hover !== null ? (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 max-w-60 -translate-x-1/2 rounded-popover border border-divider bg-overlay px-3 py-2 text-hint text-secondary shadow-popover"
          style={{ left: xs[hover], top: Math.max(0, ys[hover] - 72) }}
        >
          <p className="font-medium text-primary">{unit(amountOf(hovered))}</p>
          {hover > 0 && hovered.percent !== null ? (
            <p className="flex items-center gap-1">
              <TrendArrow up={hovered.percent >= 0} />
              {t("history.tooltipChange", {
                percent: percent(hovered.percent),
                amount: amountOf(shown[hover - 1]),
              })}
            </p>
          ) : null}
          <p>{formatDate(hovered.date)}</p>
        </div>
      ) : null}
    </div>
  );
}

/** An SVG paint server reference — a CSS function, not words. */
const gradientFill = (id: string): string => ["url(#", id, ")"].join("");

/** The years whose first day falls inside the range. */
const yearTicks = (startT: number, endT: number): number[] => {
  const out: number[] = [];
  for (let yr = new Date(startT).getFullYear() + 1; new Date(yr, 0, 1).getTime() <= endT; yr++) out.push(yr);
  return out;
};
