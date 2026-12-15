"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SuppressedValue } from "@/components/ui/SuppressedValue";
import { cn } from "@/lib/cn";
import { threeLetterMonths, useDisplayLocale } from "@/lib/date";
import type { ChartValue } from "./chartModel";

/** The drawing width, followed as the box resizes. A test or the server has no observer and gets the fallback. */
export const useChartWidth = (fallback = 640) => {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = React.useState(fallback);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      if (next > 0) setWidth(next);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
};

/** A figure written on a chart, or the dash with its reason when its group is too small to show. */
export const ChartFigure: React.FC<{ value: ChartValue; format: (n: number) => string; className?: string }> = ({
  value,
  format,
  className,
}) => {
  if (value.suppressed) return <SuppressedValue className={className} />;
  return <span className={className}>{value.value === null ? "—" : format(value.value)}</span>;
};

export type TooltipRow = { label: string; value: string };

/** What the pointer is on, and where the tooltip stands inside the chart's box. */
export type HoverPoint = { x: number; y: number; title: string; rows: TooltipRow[] };

/**
 * The chart tooltip: the light card — white, hairline, level 2, radius 10 — with the name in bold, then label → value
 * rows. It stays inside the chart's box, flipping left of the point near the right edge.
 */
export const ChartTooltip: React.FC<{ hover: HoverPoint | null; width: number }> = ({ hover, width }) => {
  if (!hover) return null;
  const flip = hover.x > width - 190;
  return (
    <div
      role="tooltip"
      data-slot="chart-tooltip"
      className={cn(
        "pointer-events-none absolute z-10 flex min-w-[150px] flex-col gap-1.5 rounded-popover border border-divider bg-overlay px-3 py-2.5 shadow-popover",
        flip ? "-translate-x-full" : "",
      )}
      style={{ left: flip ? hover.x - 12 : hover.x + 12, top: Math.max(0, hover.y - 12) }}
    >
      <b className="text-label font-semibold text-primary">{hover.title}</b>
      <div className="grid grid-cols-[1fr_auto] gap-x-5 gap-y-1.5">
        {hover.rows.map((row) => (
          <React.Fragment key={row.label}>
            <span className="text-label font-normal text-secondary">{row.label}</span>
            <b className="text-label text-primary">{row.value}</b>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export type LegendItem = { key: string; label: string; swatch: string; dashed?: boolean };

/** Under the chart on the left: it belongs to the chart. Text is ink-grey; the dot or the dash carries the colour. */
export const ChartLegend: React.FC<{ items: LegendItem[]; className?: string }> = ({ items, className }) => (
  <div data-slot="chart-legend" className={cn("flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-hint text-tertiary", className)}>
    {items.map((item) => (
      <span key={item.key} className="inline-flex items-center gap-1.5">
        {item.dashed ? (
          <span aria-hidden className={cn("inline-block w-3.5 border-t-2 border-dashed", item.swatch)} />
        ) : (
          <span aria-hidden className={cn("inline-block size-2 rounded-pill", item.swatch)} />
        )}
        {item.label}
      </span>
    ))}
  </div>
);

/** The heat map's scale, under the chart on the right: Less, five steps, More. */
export const ChartScale: React.FC<{ steps: readonly string[] }> = ({ steps }) => {
  const t = useTranslations("reports.chart");
  return (
    <div data-slot="chart-scale" className="ml-auto flex items-center gap-1.5 text-hint text-tertiary">
      {t("less")}
      {steps.map((step) => (
        <span key={step} aria-hidden className={cn("inline-block h-2.5 w-4 rounded-glyph", step)} />
      ))}
      {t("more")}
    </div>
  );
};

/**
 * A period as an axis says it: a series step or a month bucket comes as an ISO date ("2026-08-01", "2026-08") and
 * reads "Aug" or "Aug 2026"; any other label is written as it came.
 */
export const usePeriodLabel = () => {
  const locale = useDisplayLocale();
  return React.useCallback(
    (raw: string, style: "month" | "monthYear" = "month") => {
      const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(raw.trim());
      if (!m) return raw;
      const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3] ?? "1"));
      const text = new Intl.DateTimeFormat(locale, style === "month" ? { month: "short" } : { month: "short", year: "numeric" })
        .format(date)
        .replace(/\.$/, "");
      return threeLetterMonths(text);
    },
    [locale],
  );
};

/** "Other · {n}", the folded rows' name. */
/** A group's second line in the reader's language: a doer's parts in the tasks, "Manager, Named in the task". */
export const useGroupDetail = () => {
  const t = useTranslations("reports.chart.taskParts");
  return React.useCallback(
    (codes: string[] | undefined): string =>
      (codes ?? [])
        .map((code) => (t.has(code as "LINE_MANAGER") ? t(code as "LINE_MANAGER") : null))
        .filter((word): word is string => word !== null)
        .join(", "),
    [t],
  );
};

export const useCategoryLabel = () => {
  const t = useTranslations("reports.chart");
  return React.useCallback(
    (category: { label: string; folded?: number }) =>
      category.folded !== undefined ? t("other", { count: category.folded }) : category.label,
    [t],
  );
};
