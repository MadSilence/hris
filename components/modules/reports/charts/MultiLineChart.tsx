"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { CHART_SIZES, seriesFill, seriesStroke, type ChartData, type ChartSize } from "./chartModel";
import { formatterFor, useNumberFormat } from "./chartFormat";
import { ChartTooltip, useChartWidth, usePeriodLabel, type HoverPoint } from "./chartParts";
import { fittedTicks, labelStride, linePath, nearestIndex, xOf, yOf, type Frame } from "./lineGeometry";

const lastValue = (values: { value: number | null }[]) => {
  for (let i = values.length - 1; i >= 0; i--) if (values[i].value !== null) return { i, v: values[i].value as number };
  return null;
};

/**
 * Up to four groups over time, each line in its series colour and named at its end ("64 Vilnius") in ink — no legend
 * to look up. End names that would overlap are pushed apart.
 */
export const MultiLineChart: React.FC<{ data: ChartData; size?: ChartSize; height?: number; className?: string }> = ({
  data,
  size = "card",
  height,
  className,
}) => {
  const format = useNumberFormat();
  const write = formatterFor(format, data);
  const period = usePeriodLabel();
  const { ref, width } = useChartWidth();
  const [hover, setHover] = React.useState<number | null>(null);
  const h = height ?? CHART_SIZES[size].height;
  const series = data.series.slice(0, CHART_SIZES[size].lines);
  const n = data.categories.length;

  const frame: Frame = { left: 36, right: 120, top: 10, bottom: 22, width, height: h };
  const all = series.flatMap((s) => s.values.map((v) => v.value ?? 0));
  const ticks = fittedTicks([0, Math.max(0, ...all) || 1], data.unit === "number" && all.every(Number.isInteger));
  const top = ticks[2];
  const x = xOf(frame, n);
  const y = yOf(frame, top);
  const stride = labelStride(n, width - frame.left - frame.right, 44);

  // End names sit at their line's last value, at least 16 apart.
  const ends = series
    .map((s, si) => ({ si, last: lastValue(s.values), label: s.label }))
    .filter((e) => e.last !== null)
    .map((e) => ({ ...e, y: y(e.last!.v) }))
    .sort((a, b) => a.y - b.y);
  for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 16) ends[k].y = ends[k - 1].y + 16;

  const hovered: HoverPoint | null =
    hover === null
      ? null
      : {
          x: x(hover),
          y: frame.top,
          title: period(data.categories[hover]?.label ?? "", "monthYear"),
          rows: series.map((s) => ({ label: s.label, value: s.values[hover]?.value === null ? "—" : write(s.values[hover].value as number) })),
        };

  return (
    <div ref={ref} data-chart="MULTI_LINE" className={cn("relative w-full", className)}>
      <svg
        role="img"
        aria-label={data.measureLabel}
        width={width}
        height={h}
        className="block overflow-visible"
        onMouseMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          if (n > 0) setHover(nearestIndex(e.clientX - box.left, n, x));
        }}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={frame.left} x2={width - frame.right} y1={y(tick)} y2={y(tick)} className="stroke-chart-grid" />
            <text x={frame.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-tertiary text-chart-small">
              {write(tick)}
            </text>
          </g>
        ))}
        {hover !== null ? <line x1={x(hover)} x2={x(hover)} y1={frame.top} y2={h - frame.bottom} className="stroke-strong" /> : null}
        {series.map((s, si) => (
          <g key={s.key}>
            <path d={linePath(s.values, x, y)} fill="none" className={seriesStroke(si)} strokeWidth={2} strokeLinejoin="round" />
            {s.values.map((v, i) =>
              v.value === null ? null : <circle key={i} cx={x(i)} cy={y(v.value)} r={2.5} className={seriesFill(si)} />,
            )}
          </g>
        ))}
        {ends.map((e) => (
          <text key={e.si} x={x(e.last!.i) + 10} y={e.y} dy="0.32em" className="fill-primary text-hint">
            <tspan className="font-medium">{write(e.last!.v)}</tspan> <tspan className="fill-secondary">{e.label}</tspan>
          </text>
        ))}
        {data.categories.map((c, i) =>
          i % stride === 0 || i === n - 1 ? (
            <text key={c.key} x={x(i)} y={h - 4} textAnchor="middle" className="fill-tertiary text-hint">
              {period(c.label)}
            </text>
          ) : null,
        )}
      </svg>
      <ChartTooltip hover={hovered} width={width} />
    </div>
  );
};
