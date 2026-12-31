"use client";

import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { dayIn } from "@/lib/date";

/** Today by the company's clock, `YYYY-MM-DD` — the day the server's own rules about leave are measured from. */
export const useCompanyToday = (): string => {
  const { data } = useUserSettings();
  return dayIn(new Date(), data?.companyTimeZone);
};
