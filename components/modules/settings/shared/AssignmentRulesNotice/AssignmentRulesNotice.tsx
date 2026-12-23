"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

type Props = {
  count?: number;
  /** Live flows the delete pauses, by name. */
  automations?: string[];
  /** The impact is still being asked. */
  isLoading?: boolean;
  /** It could not be read: said, or silence would read as "nothing affected". */
  isError?: boolean;
  className?: string;
};

/** The assignment rules a delete removes and the flows it pauses. Says nothing when there are none. */
export const AssignmentRulesNotice: React.FC<Props> = ({ count, automations, isLoading, isError, className }) => {
  const t = useTranslations("settings");
  const paused = automations ?? [];
  const cls = className ?? "m-0 text-body";
  if (isLoading) return <p className={cls}>{t("shared.assignmentRules.checking")}</p>;
  if (isError) return <p className={cls}>{t("shared.assignmentRules.unchecked")}</p>;
  if (!count && paused.length === 0) return null;
  return (
    <>
      {count ? <p className={cls}>{t("shared.assignmentRules.removed", { count })}</p> : null}
      {paused.length > 0 && (
        <p className={cls}>
          {t("shared.assignmentRules.flowsPaused", { count: paused.length, names: paused.join(", ") })}
        </p>
      )}
    </>
  );
};
