"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  BarChartHorizontalIcon,
  ChartBarLineIcon,
  ChartBarStackedIcon,
  ChartColumnIcon,
  ChartIncreaseIcon,
  ChartLineData01Icon,
  ChartLineData02Icon,
  ChartRingIcon,
  GridTableIcon,
  Table01Icon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import type { ChartKind } from "../charts";

export const CHART_ICONS: Record<ChartKind, IconSvgElement> = {
  NUMBER: ChartIncreaseIcon,
  BARS: BarChartHorizontalIcon,
  COLUMNS: ChartColumnIcon,
  LINE: ChartLineData01Icon,
  MULTI_LINE: ChartLineData02Icon,
  STACKED_BARS: ChartBarStackedIcon,
  TWO_SIDED_BARS: ChartBarLineIcon,
  DONUT: ChartRingIcon,
  HEAT_MAP: GridTableIcon,
  TABLE: Table01Icon,
};

const SAMPLE_NUMBER = "12";

/** Picture buttons, one per chart that fits — never a dropdown. The picked one wears the accent. */
export const ChartPicker: React.FC<{
  charts: ChartKind[];
  value: ChartKind | null;
  onChange: (chart: ChartKind) => void;
  labelledBy: string;
}> = ({ charts, value, onChange, labelledBy }) => {
  const t = useTranslations("reportEditor");
  return (
    <div className="flex flex-col gap-2">
      <div role="radiogroup" aria-labelledby={labelledBy} className="grid grid-cols-4 gap-2">
        {charts.map((chart) => {
          const picked = chart === value;
          return (
            <button
              key={chart}
              type="button"
              role="radio"
              aria-checked={picked}
              onClick={() => onChange(chart)}
              className={cn(
                "flex h-[68px] flex-col items-center justify-center gap-1.5 rounded-tint border px-1 text-hint transition-colors duration-(--duration-hover)",
                "focus-visible:shadow-focus focus-visible:outline-none",
                picked
                  ? "border-[1.5px] border-accent bg-accent-subtle font-medium text-accent-text"
                  : "border-divider bg-card text-secondary hover:border-strong hover:bg-subtle",
              )}
            >
              {chart === "NUMBER" ? (
                // A number is drawn as one: a figure says it better than a chart's icon.
                <span aria-hidden className="font-heading text-widget-title leading-6 font-semibold">
                  {SAMPLE_NUMBER}
                </span>
              ) : (
                <Icon icon={CHART_ICONS[chart]} size="lg" />
              )}
              <span className="max-w-full truncate">{t(`charts.${chart}`)}</span>
            </button>
          );
        })}
      </div>
      <p className="text-hint text-tertiary">{t("settings.chartHint")}</p>
    </div>
  );
};
