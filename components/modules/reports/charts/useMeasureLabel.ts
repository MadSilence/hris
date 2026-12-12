"use client";

import { useTranslations } from "next-intl";
import type { ReportColumn } from "@/api/modules/reports/dto";
import { KNOWN_MEASURES } from "../editor/editorCatalogue";

/**
 * A measure's name in the reader's language. Java sends one English label per column; noddo's own measures are named
 * from the catalogue instead, so a table reads the same word as the editor that built it. A measure over a field keeps
 * Java's label, which carries the company's own field name.
 */
export const useMeasureLabel = () => {
  const t = useTranslations("reportEditor");
  return (column: Pick<ReportColumn, "key" | "label" | "kind">): string =>
    column.kind === "MEASURE" && KNOWN_MEASURES.includes(column.key)
      ? t(`measures.${column.key}` as "measures.headcount")
      : column.label;
};
