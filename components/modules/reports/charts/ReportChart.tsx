"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useDateFormatter } from "@/lib/date";
import type { ChartSize } from "./chartModel";
import type { BuiltChart } from "./buildChart";
import { useNumberFormat } from "./chartFormat";
import { BarsChart } from "./BarsChart";
import { ColumnsChart } from "./ColumnsChart";
import { DonutChart } from "./DonutChart";
import { HeatMapChart } from "./HeatMapChart";
import { LineChart } from "./LineChart";
import { MultiLineChart } from "./MultiLineChart";
import { NumberChart } from "./NumberChart";
import { ReportTable } from "./ReportTable";
import { StackedBarsChart } from "./StackedBarsChart";
import { TwoSidedBarsChart } from "./TwoSidedBarsChart";

const JOINED_LEFT = new Set(["hires", "leavers"]);

/** Draws a built chart at a size: the card's 200, the report window's or a Home widget's. */
export const ReportChart: React.FC<{ chart: BuiltChart; size?: ChartSize; height?: number; className?: string }> = ({
  chart,
  size = "card",
  height,
  className,
}) => {
  const t = useTranslations("reports.chart");
  const format = useNumberFormat();
  const formatDate = useDateFormatter();
  switch (chart.kind) {
    case "TABLE":
      return <ReportTable table={chart.table} size={size} className={className} />;
    case "NUMBER": {
      const change = chart.change
        ? chart.change.against === "YEAR_AGO"
          ? t("changeYearAgo", { delta: format.delta(chart.change.delta) })
          : t("changeSince", { delta: format.delta(chart.change.delta), date: formatDate(chart.change.date ?? "", { style: "medium" }) })
        : undefined;
      return (
        <NumberChart
          value={chart.value}
          unit={chart.unit}
          currency={chart.currency}
          caption={chart.measureLabel}
          change={change}
          spark={chart.spark}
          bars={chart.bars}
          size={size}
          className={className}
        />
      );
    }
    case "BARS":
      return <BarsChart data={chart.data} size={size} className={className} />;
    case "COLUMNS":
      return <ColumnsChart data={chart.data} size={size} height={height} className={className} />;
    case "LINE":
      return <LineChart data={chart.data} size={size} height={height} className={className} />;
    case "MULTI_LINE":
      return <MultiLineChart data={chart.data} size={size} height={height} className={className} />;
    case "STACKED_BARS":
      return <StackedBarsChart data={chart.data} size={size} className={className} />;
    case "TWO_SIDED_BARS": {
      const words = chart.measureKeys.every((k) => JOINED_LEFT.has(k)) ? ([t("joined"), t("left")] as [string, string]) : undefined;
      return <TwoSidedBarsChart data={chart.data} size={size} height={height} legend={words} className={className} />;
    }
    case "DONUT":
      return <DonutChart data={chart.data} size={size} className={className} />;
    case "HEAT_MAP":
      return <HeatMapChart data={chart.data} size={size} className={className} />;
  }
};
