"use client";

import * as React from "react";
import type { ChartPoint } from "../../model/blocks";
import { cn } from "@/lib/cn";
import { useDisplayLocale } from "@/lib/date";
import { formatPercent } from "@/lib/formatPercent";

/**
 * Small charts inside an answer: grey marks with the one that matters in the company's first series colour, values in
 * text ink. Plain SVG — an answer's chart is a few marks, and the report charts live in a module of their own.
 */

const W = 400;

/** Bars: the biggest one is the one the answer is about, the rest grey; "Other" is always grey. */
export const BarChart: React.FC<{ points: ChartPoint[]; other?: number | null; otherLabel: string; write: (n: number) => string }> = ({ points, other, otherLabel, write }) => {
  const bars = other ? [...points, { label: otherLabel, value: other }] : points;
  const max = Math.max(1, ...bars.map((b) => b.value));
  const top = Math.max(...points.map((p) => p.value));
  const h = 140;
  const plot = 104;
  const step = W / bars.length;
  const width = Math.min(40, step * 0.6);
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full" role="img" aria-hidden>
      <line x1={0} x2={W} y1={plot + 8} y2={plot + 8} className="stroke-chart-grid" strokeWidth={1} />
      {bars.map((b, i) => {
        const bh = Math.max(2, (b.value / max) * (plot - 16));
        const x = i * step + (step - width) / 2;
        const y = plot + 8 - bh;
        const mark = i < points.length && b.value === top;
        return (
          <g key={`${b.label}-${i}`}>
            <rect x={x} y={y} width={width} height={bh} rx={4} className={mark ? "fill-chart-1" : "fill-chart-neutral"} />
            <text x={x + width / 2} y={y - 4} textAnchor="middle" className="fill-primary text-hint font-medium">
              {write(b.value)}
            </text>
            <text x={x + width / 2} y={h - 4} textAnchor="middle" className="fill-tertiary text-hint">
              {b.label.length > 10 ? `${b.label.slice(0, 9)}…` : b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/** One line; the last point is today's and wears a ring. Hovering a point says its value. */
export const LineChart: React.FC<{ points: ChartPoint[]; write: (n: number) => string }> = ({ points, write }) => {
  const [hover, setHover] = React.useState<number | null>(null);
  const h = 140;
  const plot = 108;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i: number) => (points.length === 1 ? W / 2 : 8 + (i * (W - 16)) / (points.length - 1));
  const y = (v: number) => 12 + (1 - (v - min) / span) * (plot - 24);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.value)}`).join(" ");
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full" role="img" aria-hidden onMouseLeave={() => setHover(null)}>
      {[0, 0.5, 1].map((f) => (
        <line key={f} x1={0} x2={W} y1={12 + f * (plot - 24)} y2={12 + f * (plot - 24)} className="stroke-chart-grid" strokeWidth={1} />
      ))}
      <path d={path} fill="none" className="stroke-chart-1" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => {
        const last = i === points.length - 1;
        return (
          <g key={`${p.label}-${i}`} onMouseEnter={() => setHover(i)}>
            <circle cx={x(i)} cy={y(p.value)} r={10} className="fill-card" fillOpacity={0} />
            {(last || hover === i) && (
              <circle cx={x(i)} cy={y(p.value)} r={4} strokeWidth={2} className="fill-card stroke-chart-1" />
            )}
            {i % labelEvery === 0 && (
              <text x={x(i)} y={h - 4} textAnchor="middle" className="fill-tertiary text-hint">
                {p.label.length > 8 ? `${p.label.slice(0, 7)}…` : p.label}
              </text>
            )}
          </g>
        );
      })}
      {hover !== null && (
        <text
          x={Math.min(Math.max(x(hover), 24), W - 24)}
          y={Math.max(y(points[hover].value) - 10, 10)}
          textAnchor="middle"
          className="fill-primary text-hint font-medium"
        >
          {write(points[hover].value)}
        </text>
      )}
    </svg>
  );
};

const DONUT_TONES = ["stroke-chart-1", "stroke-chart-2", "stroke-chart-other"] as const;
const DOT_TONES = ["bg-chart-1", "bg-chart-2", "bg-chart-other"] as const;

/** Two or three parts at most, with the numbers beside it in a small table. */
export const DonutChart: React.FC<{
  points: ChartPoint[];
  other?: number | null;
  words: { other: string; measure: string; share: string };
  write: (n: number) => string;
}> = ({ points, other, words, write }) => {
  const locale = useDisplayLocale();
  const parts = (other ? [...points, { label: words.other, value: other }] : points).slice(0, 3);
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = 36;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 96 96" className="size-24 shrink-0 -rotate-90" role="img" aria-hidden>
        {parts.map((p, i) => {
          const length = (p.value / total) * c;
          const arc = (
            <circle
              key={`${p.label}-${i}`}
              cx={48}
              cy={48}
              r={r}
              fill="none"
              strokeWidth={14}
              strokeDasharray={`${length} ${c - length}`}
              strokeDashoffset={-offset}
              className={DONUT_TONES[i]}
            />
          );
          offset += length;
          return arc;
        })}
      </svg>
      <table className="min-w-0 flex-1 text-label font-normal">
        <thead>
          <tr className="text-hint text-tertiary">
            <th className="pb-1 text-left font-medium" />
            <th className="pb-1 text-right font-medium">{words.measure}</th>
            <th className="pb-1 text-right font-medium">{words.share}</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((p, i) => (
            <tr key={`${p.label}-${i}`}>
              <td className="py-1 pr-2">
                <span className="flex min-w-0 items-center gap-2 text-primary">
                  <span aria-hidden className={cn("size-2 shrink-0 rounded-pill", DOT_TONES[i])} />
                  <span className="truncate">{p.label}</span>
                </span>
              </td>
              <td className="py-1 text-right text-primary tabular-nums">{write(p.value)}</td>
              <td className="py-1 text-right text-secondary tabular-nums">{formatPercent((p.value / total) * 100, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
