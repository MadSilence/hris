"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

type Props = {
  count?: number;
  /** The impact is still being asked. */
  isLoading?: boolean;
  /** It could not be read: said, or silence would read as "nothing affected". */
  isError?: boolean;
  className?: string;
};

/** The assignment rules a delete removes. Says nothing when there are none. */
export const AssignmentRulesNotice: React.FC<Props> = ({ count, isLoading, isError, className }) => {
  const t = useTranslations("settings");
  const cls = className ?? "m-0 text-body";
  if (isLoading) return <p className={cls}>{t("shared.assignmentRules.checking")}</p>;
  if (isError) return <p className={cls}>{t("shared.assignmentRules.unchecked")}</p>;
  if (!count) return null;
  return <p className={cls}>{t("shared.assignmentRules.removed", { count })}</p>;
};
