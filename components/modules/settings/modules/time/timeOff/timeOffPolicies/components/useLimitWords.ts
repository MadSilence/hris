import { useCallback } from "react";
import { useTranslations } from "next-intl";
import type { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";

/** How low a balance may go, as words: "−5 days", "0 days". */
export const useLimitWords = () => {
  const t = useTranslations("timeOff.belowLimit");
  const { format } = useDayAmount();
  return useCallback((limit: number, unit: TimeOffPolicyUnit) => {
    const count = Math.abs(limit);
    return t("limit", { unit, count, amount: `${limit < 0 ? "−" : ""}${format(count)}` });
  }, [t, format]);
};
