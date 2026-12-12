"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { CHART_SIZES, type ChartData, type ChartSize } from "./chartModel";
import { formatterFor, useNumberFormat } from "./chartFormat";
import { ChartLegend, ChartTooltip, useChartWidth, usePeriodLabel, type HoverPoint } from "./chartParts";
import { areaPath, fittedTicks, labelStride, linePath, nearestIndex, xOf, yOf, type Frame } from "./lineGeometry";

/**
 * One number over time: a 2 px accent line with a dot on every step (the last filled), a soft fill under it, and the
 * same period a year earlier as a dashed grey line with its legend. The last value is written beside its dot.
 */
const fillUrl = (id: string) => "url(#" + id + ")";

export const LineChart: React.FC<{ data: ChartData; size?: ChartSize; height?: number; className?: string }> = ({
  data,
  size = "card",
  height,
  className,
}) => {
  const t = useTranslations("reports.chart");
  const format = useNumberFormat();
  const write = formatterFor(format, data);
  const period = usePeriodLabel();
  const gradient = React.useId();
  const { ref, width } = useChartWidth();
  const [hover, setHover] = React.useState<number | null>(null);
  const h = height ?? CHART_SIZES[size].height;
  const values = data.series[0]?.values ?? [];
  const compare = data.compare;
  const n = data.categories.length;

  const frame: Frame = { left: 36, right: 40, top: 14, bottom: 22, width, height: h };
  const all = [...values, ...(compare ?? [])].flatMap((v) => (v.value === null ? [] : [v.value]));
  const ticks = fittedTicks(all, data.unit === "number" && all.every(Number.isInteger));
  const x = xOf(frame, n);
  const y = yOf(frame, ticks[2], ticks[0]);
  const base = h - frame.bottom;
  const stride = labelStride(n, width - frame.left - frame.right, 44);
  const lastIndex = values.reduce((last, v, i) => (v.value === null ? last : i), -1);

  const hovered: HoverPoint | null =
    hover === null
      ? null
      : {
          x: x(hover),
          y: values[hover]?.value === null || values[hover] === undefined ? frame.top : y(values[hover].value as number),
          title: period(data.categories[hover]?.label ?? "", "monthYear"),
          rows: [
            { label: data.measureLabel, value: values[hover]?.value === null ? "—" : write(values[hover].value as number) },
            ...(compare
              ? [{ label: t("yearEarlierTitle"), value: compare[hover]?.value === null ? "—" : write(compare[hover].value as number) }]
              : []),
          ],
        };

  return (
    <div className={cn("flex w-full flex-col gap-3.5", className)}>
      <div ref={ref} data-chart="LINE" className="relative w-full">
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
          <defs>
            <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" className="[stop-color:var(--chart-1)]" stopOpacity={0.14} />
              <stop offset="100%" className="[stop-color:var(--chart-1)]" stopOpacity={0} />
            </linearGradient>
          </defs>
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={frame.left} x2={width - frame.right} y1={y(tick)} y2={y(tick)} className="stroke-chart-grid" />
              <text x={frame.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-tertiary text-chart-small">
                {write(tick)}
              </text>
            </g>
          ))}
          {compare ? (
            <path d={linePath(compare, x, y)} fill="none" className="stroke-disabled" strokeWidth={2} strokeDasharray="4 4" />
          ) : null}
          <path d={areaPath(values, x, y, base)} fill={fillUrl(gradient)} stroke="none" />
          <path d={linePath(values, x, y)} fill="none" className="stroke-chart-1" strokeWidth={2} strokeLinejoin="round" />
          {hover !== null ? <line x1={x(hover)} x2={x(hover)} y1={frame.top} y2={base} className="stroke-strong" /> : null}
          {values.map((v, i) =>
            v.value === null ? null : (
              <circle
                key={data.categories[i].key}
                cx={x(i)}
                cy={y(v.value)}
                r={i === lastIndex ? 4 : 3}
                strokeWidth={2}
                className={cn("stroke-chart-1", i === lastIndex ? "fill-chart-1" : "fill-card")}
              />
            ),
          )}
          {lastIndex >= 0 ? (
            <text x={x(lastIndex) + 8} y={y(values[lastIndex].value as number)} dy="0.32em" className="fill-primary text-hint font-medium">
              {write(values[lastIndex].value as number)}
            </text>
          ) : null}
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
      {compare ? <ChartLegend items={[{ key: "compare", label: t("yearEarlier"), swatch: "border-disabled", dashed: true }]} /> : null}
    </div>
  );
};
