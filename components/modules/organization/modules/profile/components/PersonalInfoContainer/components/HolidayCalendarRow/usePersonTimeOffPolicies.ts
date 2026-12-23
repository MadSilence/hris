import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import { useTimeOffPolicies } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies";
import { panelOrder, standingsOf } from "@/components/modules/calendar/components/UserTimeOffBalances/TimeOffSidePanel";
import { dateToISO } from "@/lib/date";

/** The person's time off policies, in the order their Time off tab lists them; undefined until both reads are here. */
export const usePersonTimeOffPolicies = (userId: string): { id: string; name: string }[] | undefined => {
  const tCalendar = useTranslations("calendar");
  const balances = useEmployeeTimeOffBalancesByUser({ userId }).data;
  const policies = useTimeOffPolicies().data;
  const fallbackName = tCalendar("balances.fallbackName");
  return useMemo(() => {
    if (!balances || !policies) return undefined;
    const byId = new Map(policies.map((policy) => [policy.id, policy]));
    return panelOrder(standingsOf(balances, byId, dateToISO(new Date()), fallbackName))
      .map(({ policyId, name }) => ({ id: policyId, name }));
  }, [balances, policies, fallbackName]);
};
