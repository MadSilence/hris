"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { ReportDefinition } from "@/api/modules/reports/dto";
import { aboutCalendars, fromDefinition, isList, type EditorSettings } from "./editorModel";
import { PeopleInSentence } from "./PeopleInSentence";
import type { EditorWords } from "./useEditorWords";

/** A changeable word: highlighted, never a control — the settings are on the left. */
const Mark = (chunks: React.ReactNode) => <span className="rounded-glyph box-decoration-clone bg-accent-subtle px-1 text-accent-text">{chunks}</span>;

/** The gap before anything is picked. */
const Gap = (chunks: React.ReactNode) => (
  <span className="rounded-glyph border border-dashed border-accent-ring px-1 text-tertiary">{chunks}</span>
);

/** The report in one line: "Show headcount by office for everyone, as of 31 Dec 2025."; a list says "List everyone, today." */
export const ReportSentence: React.FC<{ settings: EditorSettings; base: ReportDefinition | null; words: EditorWords; today: string }> = ({
  settings,
  base,
  words,
  today,
}) => {
  const t = useTranslations("reportEditor");
  const people = () => <PeopleInSentence people={settings.people} />;
  // A list of people keeps the day it was made with, whatever When says.
  const listed = base?.shape === "TABLE" ? fromDefinition(base, today) : settings;
  const text = settings.measure && aboutCalendars(settings.measure)
    ? t.rich("sentence.calendars", {
        what: words.inlineMeasure(settings.measure),
        split: settings.split ? words.inlineSplit(settings.split) : "none",
        then: settings.split && settings.thenBy ? words.inlineSplit(settings.thenBy) : "none",
        m: Mark,
      })
    : settings.measure
    ? t.rich("sentence.full", {
        what: words.inlineMeasure(settings.measure),
        split: settings.split ? words.inlineSplit(settings.split) : "none",
        then: settings.split && settings.thenBy && settings.when.kind === "DAY" ? words.inlineSplit(settings.thenBy) : "none",
        people,
        when: words.whenInSentence(settings, today),
        compare: words.compareInSentence(settings) ?? "none",
        m: Mark,
      })
    : isList(base)
    ? t.rich("sentence.list", { people, when: words.whenInSentence(listed, today), m: Mark })
    : t.rich("sentence.empty", { gap: Gap });
  return <p className="font-heading text-section-title leading-7 font-medium wrap-break-word text-primary">{text}</p>;
};
