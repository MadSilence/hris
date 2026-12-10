"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { CHART_SIZES, leaderIndex, type ChartData, type ChartSize } from "./chartModel";
import { formatterFor, useNumberFormat } from "./chartFormat";
import { ChartTooltip, useCategoryLabel, useChartWidth, usePeriodLabel, type HoverPoint } from "./chartParts";

const TOP = 20;
const BOTTOM = 22;

/** A column with only its top corners rounded: it stands on the baseline. */
export const columnPath = (x: number, y: number, w: number, h: number, r: number): string => {
  const radius = Math.min(r, w / 2, h);
  return `M ${x} ${y + h} V ${y + radius} Q ${x} ${y} ${x + radius} ${y} H ${x + w - radius} Q ${x + w} ${y} ${x + w} ${y + radius} V ${y + h} Z`;
};

/**
 * Groups that have an order — tenure, age, weeks: one column each from zero, the value above it, the label under it,
 * the biggest in the accent. Labels that would collide are thinned, the first and the last kept.
 */
export const ColumnsChart: React.FC<{ data: ChartData; size?: ChartSize; height?: number; className?: string }> = ({
  data,
  size = "card",
  height,
  className,
}) => {
  const format = useNumberFormat();
  const write = formatterFor(format, data);
  const label = useCategoryLabel();
  const period = usePeriodLabel();
  const { ref, width } = useChartWidth();
  const [hover, setHover] = React.useState<HoverPoint | null>(null);
  const h = height ?? CHART_SIZES[size].height;
  const series = data.series[0];
  const n = data.categories.length;
  if (!series || n === 0) return <div ref={ref} />;

  const max = Math.max(0, ...series.values.map((v) => v.value ?? 0));
  const leader = leaderIndex(series.values);
  const slot = width / n;
  const colW = Math.min(48, slot * 0.62);
  const inner = h - TOP - BOTTOM;
  const every = Math.max(1, Math.ceil(56 / slot));

  return (
    <div ref={ref} data-chart="COLUMNS" className={cn("relative w-full", className)} onMouseLeave={() => setHover(null)}>
      <svg role="img" aria-label={data.measureLabel} width={width} height={h} className="block overflow-visible">
        <line x1={0} x2={width} y1={TOP + inner} y2={TOP + inner} className="stroke-chart-grid" />
        {data.categories.map((category, i) => {
          const value = series.values[i];
          const v = Math.max(0, value.value ?? 0);
          const colH = max > 0 ? (v / max) * inner : 0;
          const x = i * slot + (slot - colW) / 2;
          const y = TOP + inner - colH;
          const name = period(label(category));
          const showLabel = i % every === 0 || i === n - 1;
          return (
            <g
              key={category.key}
              onMouseMove={() =>
                setHover({
                  x: x + colW / 2,
                  y,
                  title: name,
                  rows: [{ label: data.measureLabel, value: value.value === null ? "—" : write(value.value) }],
                })
              }
            >
              <rect x={i * slot} y={0} width={slot} height={h} className="fill-transparent" />
              {colH > 0 ? (
                <path d={columnPath(x, y, colW, colH, 6)} className={i === leader ? "fill-chart-1" : "fill-chart-neutral"} />
              ) : null}
              <text x={x + colW / 2} y={y - 6} textAnchor="middle" className="fill-primary text-hint font-medium">
                {value.suppressed ? "—" : value.value === null ? "" : write(value.value)}
              </text>
              {showLabel ? (
                <text x={x + colW / 2} y={h - 4} textAnchor="middle" className="fill-tertiary text-hint">
                  {name}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <ChartTooltip hover={hover} width={width} />
    </div>
  );
};
