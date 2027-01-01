import type { NumberFormatter } from "@/lib/figureFormat";
import type { ChartData } from "./chartModel";

export { numberFormatter, useNumberFormat, type NumberFormatter } from "@/lib/figureFormat";

/** A chart's own figures, written in its unit and currency. */
export const formatterFor = (format: NumberFormatter, data: Pick<ChartData, "unit" | "currency">) => (n: number) =>
  format.value(n, data.unit, data.currency);
