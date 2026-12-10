"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { TruncatedText } from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";
import { CHART_SIZES, seriesBg, type ChartData, type ChartSize } from "./chartModel";
import { formatterFor, useNumberFormat } from "./chartFormat";
import { ChartLegend, ChartTooltip, useCategoryLabel, useChartWidth, type HoverPoint } from "./chartParts";

/**
 * Names split by a second thing: one bar per name, its parts side by side in the series colours with a 2 px gap, the
 * row's sum on the right. The caller folds the rows ({@link foldStacked}); the legend sits under the chart.
 */
export const StackedBarsChart: React.FC<{ data: ChartData; size?: ChartSize; className?: string }> = ({
  data,
  size = "card",
  className,
}) => {
  const t = useTranslations("reports.chart");
  const format = useNumberFormat();
  const write = formatterFor(format, data);
  const label = useCategoryLabel();
  const { ref, width } = useChartWidth();
  const [hover, setHover] = React.useState<HoverPoint | null>(null);
  const rows = data.categories.slice(0, CHART_SIZES[size].stackRows);
  const sums = rows.map((_, i) => data.series.reduce((sum, s) => sum + Math.max(0, s.values[i]?.value ?? 0), 0));
  const max = Math.max(0, ...sums);

  return (
    <div className={cn("flex w-full flex-col gap-3.5", className)}>
      <div ref={ref} data-chart="STACKED_BARS" className="relative flex flex-col gap-3" onMouseLeave={() => setHover(null)}>
        {data.total ? (
          <div className="flex items-center gap-3">
            <span className="w-[150px] shrink-0" />
            <span className="flex-1" />
            <span className="w-9 shrink-0 text-chart-total text-primary">{write(data.total.value ?? 0)}</span>
          </div>
        ) : null}
        {rows.map((category, i) => {
          const name = label(category);
          return (
            <div key={category.key} className="flex h-5 items-center gap-3">
              <TruncatedText text={name} className="w-[150px] shrink-0 text-label leading-5 font-normal text-secondary" />
              <span className="relative flex h-3 flex-1 overflow-hidden rounded-pill bg-mist">
                <span className="flex h-full gap-0.5" style={{ width: `${max > 0 ? (sums[i] / max) * 100 : 0}%` }}>
                  {data.series.map((s, si) => {
                    const v = Math.max(0, s.values[i]?.value ?? 0);
                    if (v === 0) return null;
                    return (
                      <span
                        key={s.key}
                        className={cn("h-full", seriesBg(si))}
                        style={{ flexGrow: v, flexBasis: 0 }}
                        onMouseMove={(e) => {
                          const box = e.currentTarget.closest("[data-chart]")?.getBoundingClientRect();
                          setHover({
                            x: box ? e.clientX - box.left : 0,
                            y: box ? e.clientY - box.top : 0,
                            title: t("pair", { first: name, second: s.label }),
                            rows: [
                              { label: data.measureLabel, value: write(v) },
                              { label: t("ofGroup", { group: name }), value: format.share(v, sums[i]) },
                            ],
                          });
                        }}
                      />
                    );
                  })}
                </span>
              </span>
              <span className="w-9 shrink-0 text-label text-primary">{write(sums[i])}</span>
            </div>
          );
        })}
        <ChartTooltip hover={hover} width={width} />
      </div>
      <ChartLegend items={data.series.map((s, i) => ({ key: s.key, label: s.label, swatch: seriesBg(i) }))} />
    </div>
  );
};
