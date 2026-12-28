"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useBrokenWords } from "@/components/modules/automations/brokenWords";
import type { PausedRule } from "@/models/archive";

type Props = {
  rules?: PausedRule[];
  /** The impact is still being asked. */
  isLoading?: boolean;
  /** It could not be read: said, or silence would read as "nothing stays paused". */
  isError?: boolean;
};

/** The flows that stay paused after a restore, and what turning each on would do. Says nothing when there are none. */
export const PausedRulesNotice: React.FC<Props> = ({ rules, isLoading, isError }) => {
  const t = useTranslations("common.archiveImpact");
  const broken = useBrokenWords();
  if (isLoading) return <p className="m-0 text-body text-secondary">{t("restoreChecking")}</p>;
  if (isError) return <p className="m-0 text-body text-secondary">{t("restoreUnchecked")}</p>;
  if (!rules?.length) return null;
  return (
    <div className="text-body text-secondary">
      <p className="m-0">{t("staysPaused", { count: rules.length })}</p>
      <ul className="m-0 mt-1 max-h-48 list-disc space-y-1 overflow-y-auto pl-5">
        {rules.map((rule) => (
          <li key={rule.id}>
            {rule.broken
              ? t("ruleBroken", { name: rule.name, reason: broken(rule.broken) })
              : rule.wouldGive === null
                ? t("ruleOnEvent", { name: rule.name })
                : t("ruleWouldReach", {
                    name: rule.name,
                    count: rule.wouldGive,
                    people: rule.firstPeople.length > 0 ? rule.firstPeople.join(", ") : "none",
                  })}
          </li>
        ))}
      </ul>
    </div>
  );
};
