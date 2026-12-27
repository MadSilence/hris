"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useShortDates } from "@/lib/date";
import { usePlaceholderLabel } from "@/components/modules/automations/settings/tokens";
import { isTextField, type FieldProblem } from "./coverage";

const EXAMPLE_START = "2026-12-07";

/** The words around a message's fields: what a field reads like, and why one cannot be used. */
export const useTextFieldWords = () => {
  const t = useTranslations("common.textFields");
  const label = usePlaceholderLabel();
  const dates = useShortDates();
  return React.useMemo(() => {
    const args = (p: FieldProblem) => ({
      field: label(p.name),
      count: p.count,
      first: p.names[0] ?? "",
      second: p.names[1] ?? "",
    });
    return {
      hint: t("hint"),
      exampleOf: (name: string) =>
        !isTextField(name) ? undefined : name === "startDate" ? dates.long(EXAMPLE_START) : t(`example.${name}`),
      remove: (p: FieldProblem) => (p.hidden ? t("removeHidden", { field: label(p.name) }) : t("remove", args(p))),
      cantUse: (p: FieldProblem) => t("cantUse", args(p)),
    };
  }, [t, label, dates]);
};
