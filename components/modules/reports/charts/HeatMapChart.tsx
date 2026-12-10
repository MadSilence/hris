"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { TruncatedText } from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";
import { CHART_SIZES, heatStep, SEQ_BG, type ChartData, type ChartSize } from "./chartModel";
import { formatterFor, useNumberFormat } from "./chartFormat";
import { ChartScale, ChartTooltip, useChartWidth, usePeriodLabel, type HoverPoint } from "./chartParts";

/** The two darkest steps carry white figures; the lighter ones ink. */
const INVERSE_FROM = 3;

/**
 * Two things at once — rows (departments) by columns (months): the value in every cell on five steps of the accent,
 * and "Less … More" under it on the right. A card shows the first rows; the opened report shows them all.
 */
export const HeatMapChart: React.FC<{ data: ChartData; size?: ChartSize; className?: string }> = ({
  data,
  size = "card",
  className,
}) => {
  const t = useTranslations("reports.chart");
  const format = useNumberFormat();
  const write = (n: number) => formatterFor(format, data)(n).replace(/%$/, "");
  const period = usePeriodLabel();
  const { ref, width } = useChartWidth();
  const [hover, setHover] = React.useState<HoverPoint | null>(null);
  const rows = data.series.slice(0, CHART_SIZES[size].heatRows);
  const numbers = rows.flatMap((s) => s.values.map((v) => v.value).filter((v): v is number => v !== null));
  const min = numbers.length ? Math.min(...numbers) : 0;
  const max = numbers.length ? Math.max(...numbers) : 0;

  return (
    <div className={cn("flex w-full flex-col gap-3.5", className)}>
      <div ref={ref} data-chart="HEAT_MAP" className="relative flex w-full flex-col gap-[3px]" onMouseLeave={() => setHover(null)}>
        <div className="flex h-4 gap-[3px]">
          <span className="w-[130px] shrink-0" />
          {data.categories.map((c) => (
            <span key={c.key} className="min-w-0 flex-1 truncate text-center text-chart-small text-tertiary">
              {period(c.label)}
            </span>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.key} className="flex h-6 items-center gap-[3px]">
            <TruncatedText text={row.label} className="w-[130px] shrink-0 text-label leading-5 font-normal text-secondary" />
            {row.values.map((v, i) => {
              const step = v.value === null ? -1 : heatStep(v.value, min, max);
              return (
                <span
                  key={data.categories[i].key}
                  className={cn(
                    "flex h-6 min-w-0 flex-1 items-center justify-center rounded-tag text-chart-small leading-6",
                    step < 0 ? "bg-mist text-tertiary" : SEQ_BG[step],
                    step >= INVERSE_FROM ? "text-on-inverse" : "text-primary",
                  )}
                  onMouseMove={(e) => {
                    const box = e.currentTarget.closest("[data-chart]")?.getBoundingClientRect();
                    setHover({
                      x: box ? e.clientX - box.left : 0,
                      y: box ? e.clientY - box.top : 0,
                      title: t("pair", { first: row.label, second: period(data.categories[i].label, "monthYear") }),
                      rows: [{ label: data.measureLabel, value: v.value === null ? "—" : formatterFor(format, data)(v.value) }],
                    });
                  }}
                >
                  {v.suppressed ? "—" : v.value === null ? "" : write(v.value)}
                </span>
              );
            })}
          </div>
        ))}
        <ChartTooltip hover={hover} width={width} />
      </div>
      <ChartScale steps={SEQ_BG} />
    </div>
  );
};
