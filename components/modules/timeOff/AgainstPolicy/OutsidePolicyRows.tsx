"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useBrokenRuleWords } from "@/components/modules/timeOff/lib/brokenRules";
import type { TimeOffBrokenRuleDTO } from "@/api/modules/timeOff/timeOffRequests/dto";

/** Before a request is sent: a row for each rule of the policy it does not fit. */
export const OutsidePolicyRows: FC<{
  rules: TimeOffBrokenRuleDTO[];
  /** Whose leave it is; absent on the reader's own. */
  name?: string | null;
}> = ({ rules, name }) => {
  const t = useTranslations("leave");
  const words = useBrokenRuleWords();
  return (
    <div role="alert" className="mt-5">
      <p className="mb-2 flex items-center gap-2 text-body font-semibold text-primary">
        <Icon icon={Alert02Icon} size="md" className="size-4.5 shrink-0 text-status-pending-text" />
        {t("againstPolicy.title")}
      </p>
      <ul className="m-0 list-none p-0">
        {rules.map((rule, i) => {
          const row = words.row(rule, name);
          return (
            <li key={i} className="flex items-baseline gap-3 border-t border-divider py-[9px] text-body">
              <span className="min-w-0 flex-1 text-secondary">{row.what}</span>
              <span className="shrink-0 font-medium text-primary">{row.now}</span>
              <span className="min-w-23 shrink-0 text-right text-tertiary">{row.rule}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
