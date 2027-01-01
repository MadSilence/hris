"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { usePeopleWithoutProbationEnd } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicyAssignments/hooks/usePeopleWithoutProbationEnd";
import { useDisplayLocale } from "@/lib/date";
import { listInSentence } from "@/lib/listInSentence";

/** Whose wait counts from their first day, for want of an end of probation; nothing while there is nobody. */
export const ProbationPeople: FC<{ policyId: string }> = ({ policyId }) => {
  const t = useTranslations("timeOff.policyWizard.timeAtWork");
  const locale = useDisplayLocale();
  const { data } = usePeopleWithoutProbationEnd(policyId);
  const [shown, setShown] = useState(false);
  if (!data || data.length === 0) return null;
  const names = data.map((one) => one.name);
  return (
    <>
      {t("noProbationEnd", { count: data.length })}{" "}
      {shown ? (
        <span className="text-secondary">{listInSentence(names, "conjunction", locale)}</span>
      ) : (
        <button type="button" className="font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus" onClick={() => setShown(true)}>
          {t("seeWho")}
        </button>
      )}
    </>
  );
};
