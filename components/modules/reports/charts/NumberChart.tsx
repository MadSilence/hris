"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import type { ChartData, ChartSize, ChartValue } from "./chartModel";
import { formatterFor, useNumberFormat } from "./chartFormat";
import { BarsChart } from "./BarsChart";
import { ChartFigure, ChartTooltip, useChartWidth, usePeriodLabel } from "./chartParts";
import { linePath, nearestIndex, xOf, yOf, type Frame } from "./lineGeometry";

const SPARK_W = 305;
const SPARK_H = 124;

/** The small line of the last months beside the number: a dot on every month, its first and last named under it. */
const Sparkline: React.FC<{ data: ChartData }> = ({ data }) => {
  const format = useNumberFormat();
  const write = formatterFor(format, data);
  const period = usePeriodLabel();
  const { ref, width } = useChartWidth(SPARK_W);
  const [hover, setHover] = React.useState<number | null>(null);
  const values = data.series[0]?.values ?? [];
  const n = values.length;
  const w = Math.min(width, SPARK_W);
  const frame: Frame = { left: 4, right: 4, top: 8, bottom: 8, width: w, height: SPARK_H };
  const numbers = values.map((v) => v.value).filter((v): v is number => v !== null);
  const low = numbers.length ? Math.min(...numbers) : 0;
  const high = numbers.length ? Math.max(...numbers) : 1;
  const pad = (high - low) * 0.15 || 1;
  const x = xOf(frame, n);
  const y = yOf(frame, high + pad, low >= 0 ? Math.max(0, low - pad) : low - pad);
  const first = data.categories[0];
  const last = data.categories[n - 1];

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div ref={ref} className="relative w-full max-w-[305px]">
        <svg
          role="img"
          aria-label={data.measureLabel}
          width={w}
          height={SPARK_H}
          className="block overflow-visible"
          onMouseMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            if (n > 0) setHover(nearestIndex(e.clientX - box.left, n, x));
          }}
          onMouseLeave={() => setHover(null)}
        >
          {hover !== null ? <line x1={x(hover)} x2={x(hover)} y1={frame.top} y2={SPARK_H - frame.bottom} className="stroke-strong" /> : null}
          <path d={linePath(values, x, y)} fill="none" className="stroke-chart-1" strokeWidth={2} strokeLinejoin="round" />
          {values.map((v, i) =>
            v.value === null ? null : (
              <circle key={i} cx={x(i)} cy={y(v.value)} r={i === n - 1 ? 3.5 : 2.5} className="fill-chart-1" />
            ),
          )}
        </svg>
        <ChartTooltip
          width={w}
          hover={
            hover === null
              ? null
              : {
                  x: x(hover),
                  y: 0,
                  title: period(data.categories[hover]?.label ?? "", "monthYear"),
                  rows: [{ label: data.measureLabel, value: values[hover]?.value === null ? "—" : write(values[hover].value as number) }],
                }
          }
        />
      </div>
      {first && last ? (
        <div className="flex max-w-[305px] justify-between text-hint text-tertiary">
          <span>{period(first.label, "monthYear")}</span>
          <span>{period(last.label, "monthYear")}</span>
        </div>
      ) : null}
    </div>
  );
};

/**
 * One number with what it is and how it changed. Beside it, the last months as a small line; or, for a number that
 * comes with its parts (Early leavers, a report as of a date), the bars under it — one group, never the number alone.
 */
export const NumberChart: React.FC<{
  value: ChartValue;
  unit: ChartData["unit"];
  currency?: string;
  /** What the number is: "people today". */
  caption?: string;
  /** How it changed, or a second line: "+22 vs a year ago". */
  change?: string;
  spark?: ChartData;
  bars?: ChartData;
  size?: ChartSize;
  className?: string;
}> = ({ value, unit, currency, caption, change, spark, bars, size = "card", className }) => {
  const format = useNumberFormat();
  const write = (n: number) => format.value(n, unit, currency);
  const hero = size === "widget" ? "text-hero-s" : bars ? "text-report-hero-m" : "text-report-hero";
  const number = (
    <div className="flex min-w-0 items-end gap-3.5">
      <ChartFigure value={value} format={write} className={cn("shrink-0 text-primary", hero)} />
      {caption || change ? (
        <span className="flex min-w-0 flex-col pb-2.5">
          {caption ? <span className="truncate text-body text-secondary">{caption}</span> : null}
          {change ? <span className="truncate text-hint text-tertiary">{change}</span> : null}
        </span>
      ) : null}
    </div>
  );

  if (bars) {
    return (
      <div data-chart="NUMBER" className={cn("flex w-full flex-col gap-7", className)}>
        {number}
        <BarsChart data={bars} size={size} />
      </div>
    );
  }
  return (
    <div data-chart="NUMBER" className={cn("flex w-full items-center gap-9", className)}>
      {number}
      {spark && spark.categories.length > 1 && size !== "widget" ? <Sparkline data={spark} /> : null}
    </div>
  );
};
