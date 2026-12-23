"use client";

import { useTranslations } from "next-intl";
import { useDateFormatter } from "@/lib/date";
import type { ReportFieldDTO } from "@/api/modules/reports/dto";
import { isAggregate, KNOWN_MEASURES, systemFieldKey, type EditorDataset } from "./editorCatalogue";
import { aboutCalendars, resolveDay, type EditorSettings, type MeasureChoice, type SplitChoice } from "./editorModel";

/** The first letter lower-cased, for a name standing inside a sentence; a company's own field keeps its case. */
const inline = (text: string) => (text ? text.charAt(0).toLocaleLowerCase() + text.slice(1) : text);

/**
 * The editor's names for what it shows: a measure, a split, the period — from the catalogue for noddo's own, the
 * company's word for its own fields.
 */
export const useEditorWords = (datasets: EditorDataset[]) => {
  const t = useTranslations("reportEditor");
  const formatDate = useDateFormatter();
  const fieldOf = (id: string): ReportFieldDTO | undefined => {
    for (const d of datasets) {
      const found = d.fields.find((f) => f.id === id);
      if (found) return found;
    }
    return undefined;
  };

  const measureName = (measure: MeasureChoice): string => {
    if (measure.field) {
      const label = fieldOf(measure.field)?.label ?? measure.field;
      return isAggregate(measure.id) ? t("fieldMeasure", { field: label, aggregate: t(`aggregates.${measure.id}`) }) : label;
    }
    return KNOWN_MEASURES.includes(measure.id) ? t(`measures.${measure.id}` as "measures.headcount") : measure.id;
  };

  const fieldName = (field: string): string => {
    const key = systemFieldKey(field);
    return key ? t(`fields.${key}`) : fieldOf(field)?.label ?? field;
  };

  const splitName = (split: SplitChoice): string => (split.kind === "TIME" ? t(`time.${split.step}`) : fieldName(split.field));

  const date = (iso: string) => formatDate(iso, { style: "medium" });

  const whenInSentence = (settings: EditorSettings, today: string): string => {
    const { when } = settings;
    if (when.kind === "PERIOD") {
      if (when.period === "RANGE") {
        return when.range ? t("sentence.periods.RANGE", { from: date(when.range.start), to: date(when.range.end) }) : t("periods.RANGE");
      }
      return t(`sentence.periods.${when.period}`);
    }
    if (when.day === "TODAY") return t("sentence.today");
    return t("sentence.asOf", { date: date(resolveDay(when.day, when.date, today)) });
  };

  const compareInSentence = (settings: EditorSettings): string | null => {
    const { compare } = settings;
    if (compare.preset === "NONE") return null;
    if (compare.preset === "DATE") return t("sentence.compare.DATE", { date: date(compare.date) });
    return t(`sentence.compare.${compare.preset}`);
  };

  /** The name a report gives itself from its settings, until the person types their own. */
  const autoName = (settings: EditorSettings, today: string): string | null => {
    if (!settings.measure) return null;
    if (aboutCalendars(settings.measure)) return measureName(settings.measure);
    const { when } = settings;
    let period: string;
    if (when.kind === "PERIOD") {
      period =
        when.period === "RANGE" && when.range
          ? t("autoName.periods.RANGE", { from: date(when.range.start), to: date(when.range.end) })
          : t(`autoName.periods.${when.period}`);
    } else {
      period = when.day === "TODAY" ? t("autoName.today") : t("autoName.onDate", { date: date(resolveDay(when.day, when.date, today)) });
    }
    return t("autoName.name", { what: measureName(settings.measure), when: period });
  };

  return {
    measureName,
    fieldName,
    splitName,
    // "People" as a name; in the sentence it would read "Show people for people whose…".
    inlineMeasure: (m: MeasureChoice) =>
      m.field ? measureName(m) : m.id === "headcount" ? t("sentence.headcount") : inline(measureName(m)),
    inlineSplit: (s: SplitChoice) => (s.kind === "FIELD" && !systemFieldKey(s.field) ? splitName(s) : inline(splitName(s))),
    whenInSentence,
    compareInSentence,
    autoName,
    date,
  };
};

export type EditorWords = ReturnType<typeof useEditorWords>;
