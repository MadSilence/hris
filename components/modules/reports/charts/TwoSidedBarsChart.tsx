"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { CHART_SIZES, type ChartData, type ChartSize } from "./chartModel";
import { formatterFor, useNumberFormat } from "./chartFormat";
import { ChartLegend, ChartTooltip, useChartWidth, usePeriodLabel, type HoverPoint } from "./chartParts";
import { columnPath } from "./ColumnsChart";
import { labelStride } from "./lineGeometry";

const LABELS = 18;
const VALUE = 14;

/**
 * Two opposite numbers over time: the first series above the line in the diverging blue (joined), the second below
 * it in terracotta (left), each value written at its bar's end. Names under the chart come from the series.
 */
/** Draws a down column as an up one turned over the middle line, so both keep their rounded outer end. */
const mirror = (mid: number) => ["translate(0", String(2 * mid) + ")", "scale(1", "-1)"].join(" ");

export const TwoSidedBarsChart: React.FC<{
  data: ChartData;
  size?: ChartSize;
  height?: number;
  /** The legend's words; the series' own labels when absent. */
  legend?: [string, string];
  className?: string;
}> = ({ data, size = "card", height, legend, className }) => {
  const t = useTranslations("reports.chart");
  const format = useNumberFormat();
  const write = formatterFor(format, data);
  const period = usePeriodLabel();
  const { ref, width } = useChartWidth();
  const [hover, setHover] = React.useState<HoverPoint | null>(null);
  const h = height ?? CHART_SIZES[size].height;
  const up = data.series[0]?.values ?? [];
  const down = data.series[1]?.values ?? [];
  const n = data.categories.length;
  if (n === 0) return <div ref={ref} />;

  const max = Math.max(1, ...up.map((v) => v.value ?? 0), ...down.map((v) => v.value ?? 0));
  const half = (h - LABELS - 2 * VALUE) / 2;
  const mid = VALUE + half;
  const slot = width / n;
  const barW = Math.min(28, slot * 0.5);
  const stride = labelStride(n, width, 40);
  const names = legend ?? [data.series[0]?.label ?? "", data.series[1]?.label ?? ""];

  return (
    <div className={cn("flex w-full flex-col gap-3.5", className)}>
      <div ref={ref} data-chart="TWO_SIDED_BARS" className="relative w-full" onMouseLeave={() => setHover(null)}>
        <svg role="img" aria-label={names.join(" / ")} width={width} height={h} className="block overflow-visible">
          <line x1={0} x2={width} y1={mid} y2={mid} className="stroke-chart-grid" />
          {data.categories.map((c, i) => {
            const a = Math.max(0, up[i]?.value ?? 0);
            const b = Math.max(0, down[i]?.value ?? 0);
            const ha = (a / max) * half;
            const hb = (b / max) * half;
            const x = i * slot + (slot - barW) / 2;
            return (
              <g
                key={c.key}
                onMouseMove={() =>
                  setHover({
                    x: x + barW / 2,
                    y: mid - ha,
                    title: period(c.label, "monthYear"),
                    rows: [
                      { label: names[0], value: write(a) },
                      { label: names[1], value: write(b) },
                    ],
                  })
                }
              >
                <rect x={i * slot} y={0} width={slot} height={h} className="fill-transparent" />
                {ha > 0 ? <path d={columnPath(x, mid - ha, barW, ha, 4)} className="fill-chart-positive" /> : null}
                {hb > 0 ? (
                  <path d={columnPath(x, mid - hb, barW, hb, 4)} transform={mirror(mid)} className="fill-chart-negative" />
                ) : null}
                {a > 0 ? (
                  <text x={x + barW / 2} y={mid - ha - 4} textAnchor="middle" className="fill-primary text-chart-small">
                    {write(a)}
                  </text>
                ) : null}
                {b > 0 ? (
                  <text x={x + barW / 2} y={mid + hb + 12} textAnchor="middle" className="fill-primary text-chart-small">
                    {write(b)}
                  </text>
                ) : null}
                {i % stride === 0 || i === n - 1 ? (
                  <text x={x + barW / 2} y={h - 2} textAnchor="middle" className="fill-tertiary text-hint">
                    {period(c.label)}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
        <ChartTooltip hover={hover} width={width} />
      </div>
      <ChartLegend
        items={[
          { key: "up", label: names[0] || t("joined"), swatch: "bg-chart-positive" },
          { key: "down", label: names[1] || t("left"), swatch: "bg-chart-negative" },
        ]}
      />
    </div>
  );
};
