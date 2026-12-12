"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { TruncatedText } from "@/components/ui/DataTable";
import { cn } from "@/lib/cn";
import { SERIES_BG, SERIES_STROKE, seriesBg, seriesStroke, type ChartData, type ChartSize } from "./chartModel";
import { formatterFor, useNumberFormat } from "./chartFormat";
import { ChartFigure, ChartTooltip, useCategoryLabel, useChartWidth, type HoverPoint } from "./chartParts";

const DIAMETER: Record<ChartSize, number> = { card: 154, window: 220, widget: 120 };
const THICKNESS = 22;
/** The gap between parts, in px along the ring. */
const GAP = 2;

/** An arc of the ring from one share to another, as a stroke on a circle. */
const arc = (radius: number, from: number, to: number) => {
  const circumference = 2 * Math.PI * radius;
  const length = Math.max(0, (to - from) * circumference - GAP);
  return { dasharray: `${length} ${circumference}`, dashoffset: -from * circumference };
};

/** A folded "Other" is grey whatever its place; past the palette's six the colours come round again. */
const partStroke = (data: ChartData, i: number) =>
  data.categories[i]?.folded !== undefined ? "stroke-chart-other" : seriesStroke(i % SERIES_STROKE.length);
const partBg = (data: ChartData, i: number) =>
  data.categories[i]?.folded !== undefined ? "bg-chart-other" : seriesBg(i % SERIES_BG.length);

/**
 * Parts of a whole, the biggest first and the rest as one grey "Other" last: the ring with the total inside, and
 * beside it a small table — name · People · Share.
 */
export const DonutChart: React.FC<{ data: ChartData; size?: ChartSize; className?: string }> = ({ data, size = "card", className }) => {
  const t = useTranslations("reports.chart");
  const format = useNumberFormat();
  const write = formatterFor(format, data);
  const label = useCategoryLabel();
  const { ref, width } = useChartWidth();
  const [hover, setHover] = React.useState<HoverPoint | null>(null);
  const values = data.series[0]?.values ?? [];
  const whole = values.reduce((sum, v) => sum + Math.max(0, v.value ?? 0), 0);
  const d = DIAMETER[size];
  const r = (d - THICKNESS) / 2;
  let start = 0;

  return (
    <div ref={ref} data-chart="DONUT" className={cn("relative flex w-full items-center gap-10", className)} onMouseLeave={() => setHover(null)}>
      <div className="relative shrink-0">
        <svg role="img" aria-label={data.measureLabel} width={d} height={d} viewBox={`0 0 ${d} ${d}`} className="block -rotate-90">
          <circle cx={d / 2} cy={d / 2} r={r} fill="none" strokeWidth={THICKNESS} className="stroke-mist" />
          {values.map((v, i) => {
            const share = whole > 0 ? Math.max(0, v.value ?? 0) / whole : 0;
            const { dasharray, dashoffset } = arc(r, start, start + share);
            const name = label(data.categories[i]);
            start += share;
            return (
              <circle
                key={data.categories[i].key}
                cx={d / 2}
                cy={d / 2}
                r={r}
                fill="none"
                strokeWidth={THICKNESS}
                strokeDasharray={dasharray}
                strokeDashoffset={dashoffset}
                className={partStroke(data, i)}
                onMouseMove={(e) => {
                  const box = e.currentTarget.ownerSVGElement?.parentElement?.parentElement?.getBoundingClientRect();
                  setHover({
                    x: box ? e.clientX - box.left : 0,
                    y: box ? e.clientY - box.top : 0,
                    title: name,
                    rows: [
                      { label: t("people"), value: v.value === null ? "—" : write(v.value) },
                      { label: t("share"), value: format.share(Math.max(0, v.value ?? 0), whole) },
                    ],
                  });
                }}
              />
            );
          })}
        </svg>
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-chart-total text-primary">
          {write(data.total?.value ?? whole)}
        </span>
      </div>
      <div className="flex min-w-0 max-w-[280px] flex-1 flex-col">
        <div className="flex h-7 items-center gap-2.5 text-hint text-tertiary">
          <span className="flex-1" />
          <span className="w-14 shrink-0">{t("people")}</span>
          <span className="w-12 shrink-0">{t("share")}</span>
        </div>
        {values.map((v, i) => (
          <div key={data.categories[i].key} className="flex h-8 items-center gap-2.5">
            <span aria-hidden className={cn("size-2 shrink-0 rounded-pill", partBg(data, i))} />
            <TruncatedText text={label(data.categories[i])} className="flex-1 text-label leading-5 font-normal text-primary" />
            <ChartFigure value={v} format={write} className="w-14 shrink-0 text-label leading-5 text-primary" />
            <span className="w-12 shrink-0 text-label leading-5 font-normal text-secondary">
              {v.suppressed ? "—" : format.share(Math.max(0, v.value ?? 0), whole)}
            </span>
          </div>
        ))}
      </div>
      <ChartTooltip hover={hover} width={width} />
    </div>
  );
};
