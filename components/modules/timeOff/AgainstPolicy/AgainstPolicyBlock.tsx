"use client";

import type { FC } from "react";
import { useTranslations } from "next-intl";
import { InlineAlert } from "@/components/desact/alert";
import { useBrokenRuleWords } from "@/components/modules/timeOff/lib/brokenRules";
import type { TimeOffBrokenRuleDTO } from "@/api/modules/timeOff/timeOffRequests/dto";
import { cn } from "@/lib/cn";

/** On top of a request opened in full: every rule of the policy it goes against, a sentence each. */
export const AgainstPolicyBlock: FC<{
  rules: TimeOffBrokenRuleDTO[];
  /** Whose request it is; absent on the reader's own. */
  name?: string | null;
  policy: string;
  answered?: boolean;
  className?: string;
}> = ({ rules, name, policy, answered, className }) => {
  const t = useTranslations("leave");
  const words = useBrokenRuleWords();
  return (
    <InlineAlert
      tone="declined"
      className={cn("rounded-card px-4 py-3.5 text-label font-normal", className)}
      title={<span className="font-semibold">{t("againstPolicy.title")}</span>}
    >
      {rules.map((rule, i) => (
        <p key={i} className="text-primary">{words.filed(rule, { name, policy, answered })}</p>
      ))}
    </InlineAlert>
  );
};
