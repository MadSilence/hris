"use client";

import { useTranslations } from "next-intl";
import type { ReportColumn } from "@/api/modules/reports/dto";
import { KNOWN_MEASURES, systemFieldKey } from "../editor/editorCatalogue";

/**
 * A column's name in the reader's language. Java sends one English label per column; noddo's own measures and splits
 * by a system field are named from the catalogue instead, so a table reads the same word as the editor that built it. A company's
 * own field keeps Java's label, which is the company's own name for it.
 */
export const useMeasureLabel = () => {
  const t = useTranslations("reportEditor");
  return (column: Pick<ReportColumn, "key" | "label" | "kind">): string => {
    if (column.kind === "MEASURE") {
      if (KNOWN_MEASURES.includes(column.key)) return t(`measures.${column.key}` as "measures.headcount");
      // Measures the engine runs that the editor does not offer: a draft from the chat, a share beside a count.
      return t.has(`columnMeasures.${column.key}` as "columnMeasures.share") ? t(`columnMeasures.${column.key}` as "columnMeasures.share") : column.label;
    }
    // A FIELD column is the field itself; only a split reads as its bucket ("Tenure" over the hire date).
    if (column.kind !== "DIMENSION") return column.label;
    if (column.key === "period") return t("periodColumn");
    const field = systemFieldKey(column.key);
    return field ? t(`fields.${field}`) : column.label;
  };
};
