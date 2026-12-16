"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import type { AssigneeKind, ProcessType, TemplateAssignee } from "@/models/lifecycle";

type Unit = "day" | "week" | "month";

/** A span of days in the largest unit it fills exactly: 14 → 2 weeks, 30 → 1 month, 10 → 10 days. */
export const amountOf = (days: number): { count: number; unit: Unit } =>
  days % 30 === 0 ? { count: days / 30, unit: "month" } : days % 7 === 0 ? { count: days / 7, unit: "week" } : { count: days, unit: "day" };

export type SpanWords =
  | { key: "spanBefore"; count: number; unit: Unit; to: number }
  | { key: "spanBeforeStart"; count: number; unit: Unit }
  | { key: "spanFromStart"; to: number }
  | { key: "spanBeforeLastDay"; count: number; unit: Unit }
  | { key: "spanLastWeek" };

/**
 * Where a template's tasks fall, from their day offsets: an onboarding from its first task to its last ("10 days
 * before to day 30"), an offboarding by how long before the last day it begins. A task "by the start" has no offset
 * and does not move the span. Null when there is nothing to say.
 */
export const templateSpan = (type: ProcessType, offsets: (number | null)[]): SpanWords | null => {
  const days = offsets.filter((d): d is number => d !== null);
  if (days.length === 0) return null;
  const first = Math.min(...days);
  const last = Math.max(...days);
  if (type === "OFFBOARDING") {
    return first >= -7 ? { key: "spanLastWeek" } : { key: "spanBeforeLastDay", ...amountOf(-first) };
  }
  if (first < 0) return last > 0 ? { key: "spanBefore", ...amountOf(-first), to: last } : { key: "spanBeforeStart", ...amountOf(-first) };
  return { key: "spanFromStart", to: Math.max(last, 1) };
};

/** The template card's span and its "who does the tasks" line, in the page's words. */
export const useTemplateWords = () => {
  const t = useTranslations("lifecycle");

  const span = useCallback((type: ProcessType, offsets: (number | null)[]): string | null => {
    const words = templateSpan(type, offsets);
    if (!words) return null;
    switch (words.key) {
      case "spanBefore":
        return t("lifecyclePage.templateCard.spanBefore", { count: words.count, unit: words.unit, to: words.to });
      case "spanBeforeStart":
        return t("lifecyclePage.templateCard.spanBeforeStart", { count: words.count, unit: words.unit });
      case "spanFromStart":
        return t("lifecyclePage.templateCard.spanFromStart", { to: words.to });
      case "spanBeforeLastDay":
        return t("lifecyclePage.templateCard.spanBeforeLastDay", { count: words.count, unit: words.unit });
      case "spanLastWeek":
        return t("lifecyclePage.templateCard.spanLastWeek");
    }
  }, [t]);

  const role = useCallback((type: ProcessType, kind: AssigneeKind): string | null => {
    switch (kind) {
      case "TARGET":
        return t("lifecyclePage.templateCard.target", { type });
      case "ONBOARDING_MANAGER":
      case "LINE_MANAGER":
        return t("lifecyclePage.templateCard.manager");
      case "MENTOR":
        return t("lifecyclePage.templateCard.mentor");
      default:
        return null;
    }
  }, [t]);

  /** "The new person, the manager, Peter Clark": each once, roles first, the first word capitalised. */
  const assignees = useCallback((type: ProcessType, people: (TemplateAssignee | AssigneeKind)[]): string | null => {
    const names: string[] = [];
    for (const person of people) {
      const entry = typeof person === "string" ? { kind: person, name: null } : person;
      const name = entry.kind === "SPECIFIC_USER" ? entry.name : role(type, entry.kind);
      if (name && !names.includes(name)) names.push(name);
    }
    if (names.length === 0) return null;
    const line = names.join(", ");
    return line.charAt(0).toLocaleUpperCase() + line.slice(1);
  }, [role]);

  return { span, assignees };
};
