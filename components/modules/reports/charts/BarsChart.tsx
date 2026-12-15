"use client";

import * as React from "react";
import { TruncatedText } from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";
import { CHART_SIZES, leaderIndex, type ChartData, type ChartSize } from "./chartModel";
import { formatterFor, useNumberFormat } from "./chartFormat";
import { ChartFigure, ChartTooltip, useCategoryLabel, useChartWidth, useGroupDetail, type HoverPoint } from "./chartParts";

/**
 * Names side by side, from the biggest: name · bar · value, the biggest named group in the accent and the rest grey.
 * "Other" is never the leader, however big: it is not a group anyone can act on. The total stands above the values
 * when the parts add up to it. The caller folds the rows ({@link foldRows}).
 */
export const BarsChart: React.FC<{ data: ChartData; size?: ChartSize; className?: string }> = ({
  data,
  size = "card",
  className,
}) => {
  const format = useNumberFormat();
  const write = formatterFor(format, data);
  const label = useCategoryLabel();
  const groupDetail = useGroupDetail();
  const { ref, width } = useChartWidth();
  const [hover, setHover] = React.useState<HoverPoint | null>(null);
  const series = data.series[0];
  if (!series) return null;
  const rows = data.categories.slice(0, CHART_SIZES[size].rows);
  const max = Math.max(0, ...series.values.map((v) => v.value ?? 0));
  const leader = leaderIndex(series.values.map((v, i) => (rows[i]?.folded !== undefined ? { value: null, suppressed: false } : v)));
  const labelWidth = size === "widget" ? "w-[110px]" : "w-[150px]";

  return (
    <div ref={ref} data-chart="BARS" className={cn("relative flex w-full flex-col gap-3", className)} onMouseLeave={() => setHover(null)}>
      {data.total ? (
        <div className="flex items-center gap-3">
          <span className={cn("min-w-0", labelWidth)} />
          <span className="flex-1" />
          <ChartFigure value={data.total} format={write} className="w-[52px] shrink-0 text-chart-total text-primary" />
        </div>
      ) : null}
      {rows.map((category, i) => {
        const value = series.values[i];
        const share = max > 0 && value.value !== null ? Math.max(0, value.value) / max : 0;
        const name = label(category);
        const detail = groupDetail(category.detail);
        return (
          <div
            key={category.key}
            className={cn("flex items-center gap-3", detail ? "min-h-[34px]" : "h-5")}
            onMouseMove={(e) => {
              const box = e.currentTarget.parentElement?.getBoundingClientRect();
              setHover({
                x: box ? e.clientX - box.left : 0,
                y: box ? e.clientY - box.top : 0,
                title: name,
                rows: [{ label: data.measureLabel, value: value.value === null ? "—" : write(value.value) }],
              });
            }}
          >
            {/* In a narrow card the name gives way and is cut; the bar keeps a width one can still read. */}
            {detail ? (
              <span className={cn("flex min-w-0 flex-col", labelWidth)}>
                <TruncatedText text={name} className="block text-label text-primary" />
                <TruncatedText text={detail} className="block text-hint text-tertiary" />
              </span>
            ) : (
              <TruncatedText text={name} className={cn("min-w-0 text-label leading-5 font-normal text-secondary", labelWidth)} />
            )}
            <span className="relative h-3 min-w-16 flex-1 overflow-hidden rounded-pill bg-mist">
              <span
                className={cn("absolute inset-y-0 left-0 rounded-pill", i === leader ? "bg-chart-1" : "bg-chart-neutral")}
                style={{ width: `${share * 100}%` }}
              />
            </span>
            <ChartFigure
              value={value}
              format={write}
              className={cn(
                "w-[52px] shrink-0",
                size === "window" ? "text-body font-medium text-accent-text" : "text-label text-primary",
              )}
            />
          </div>
        );
      })}
      <ChartTooltip hover={hover} width={width} />
    </div>
  );
};
