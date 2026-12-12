"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

type Props = {
  /** Unknown while the impact loads or when it failed; the dialog's other lines say so. */
  count?: number;
  className?: string;
};

/** The assignment rules a delete removes with the object. Says nothing when there are none. */
export const AssignmentRulesNotice: React.FC<Props> = ({ count, className }) => {
  const t = useTranslations("settings");
  if (!count) return null;
  return <p className={className ?? "m-0 text-body"}>{t("shared.assignmentRules.removed", { count })}</p>;
};
