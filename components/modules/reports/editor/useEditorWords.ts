"use client";

import { useTranslations } from "next-intl";
import { useDateFormatter, useDisplayLocale } from "@/lib/date";
import { inSentence } from "@/lib/inSentence";
import type { ReportFieldDTO } from "@/api/modules/reports/dto";
import { isAggregate, KNOWN_MEASURES, systemFieldKey, type EditorDataset } from "./editorCatalogue";
import { resolveDateRef } from "../period";
import { aboutCalendars, readOn, type EditorSettings, type MeasureChoice, type SplitChoice } from "./editorModel";

/**
 * The editor's names for what it shows: a measure, a split, the period — from the catalogue for noddo's own, the
 * company's word for its own fields.
 */
export const useEditorWords = (datasets: EditorDataset[]) => {
  const t = useTranslations("reportEditor");
  const formatDate = useDateFormatter();
  const locale = useDisplayLocale();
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

  const writtenDays = (when: EditorSettings["when"], today: string) =>
    when.writtenPeriod ? { from: resolveDateRef(when.writtenPeriod.from, today), to: resolveDateRef(when.writtenPeriod.to, today) } : null;

  const writtenPeriod = (when: EditorSettings["when"], today: string): string | null => {
    const days = writtenDays(when, today);
    if (!days) return null;
    return days.from === days.to ? date(days.to) : t("autoName.periods.RANGE", { from: date(days.from), to: date(days.to) });
  };

  /** The dates of the report's own that no list names, for their row in each menu; null when there are none. */
  const asWritten = ({ when, compare }: EditorSettings, today: string) => ({
    period: writtenPeriod(when, today),
    day: when.writtenDay ? date(resolveDateRef(when.writtenDay, today)) : null,
    compare: compare.written ? date(resolveDateRef(compare.written, readOn(when, today))) : null,
  });

  const whenInSentence = (settings: EditorSettings, today: string): string => {
    const { when } = settings;
    if (when.kind === "PERIOD") {
      if (when.period === "AS_WRITTEN") {
        const days = writtenDays(when, today);
        if (!days) return t("periods.RANGE");
        if (days.from !== days.to) return t("sentence.periods.RANGE", { from: date(days.from), to: date(days.to) });
        return days.to === today ? t("sentence.today") : t("sentence.asOf", { date: date(days.to) });
      }
      if (when.period === "RANGE") {
        return when.range ? t("sentence.periods.RANGE", { from: date(when.range.start), to: date(when.range.end) }) : t("periods.RANGE");
      }
      return t(`sentence.periods.${when.period}`);
    }
    if (when.day === "TODAY") return t("sentence.today");
    return t("sentence.asOf", { date: date(readOn(when, today)) });
  };

  const compareInSentence = (settings: EditorSettings, today: string): string | null => {
    const { compare } = settings;
    if (compare.preset === "NONE") return null;
    if (compare.preset === "DATE") return t("sentence.compare.DATE", { date: date(compare.date) });
    if (compare.preset === "AS_WRITTEN") {
      const day = asWritten(settings, today).compare;
      return day ? t("sentence.compare.DATE", { date: day }) : null;
    }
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
          : when.period === "AS_WRITTEN"
            ? (writtenPeriod(when, today) ?? t("periods.RANGE"))
            : t(`autoName.periods.${when.period}`);
    } else {
      period = when.day === "TODAY" ? t("autoName.today") : t("autoName.onDate", { date: date(readOn(when, today)) });
    }
    return t("autoName.name", { what: measureName(settings.measure), when: period });
  };

  return {
    measureName,
    fieldName,
    splitName,
    // "People" as a name; in the sentence it would read "Show people for people whose…".
    inlineMeasure: (m: MeasureChoice) =>
      m.field ? measureName(m) : m.id === "headcount" ? t("sentence.headcount") : inSentence(measureName(m), locale),
    // A company's own field keeps its case.
    inlineSplit: (s: SplitChoice) => (s.kind === "FIELD" && !systemFieldKey(s.field) ? splitName(s) : inSentence(splitName(s), locale)),
    whenInSentence,
    compareInSentence,
    asWritten,
    autoName,
    date,
  };
};

export type EditorWords = ReturnType<typeof useEditorWords>;
