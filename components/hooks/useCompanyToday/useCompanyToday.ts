"use client";

import { useUserSettings } from "@/components/modules/firstRun/hooks";
import { isoDateInZone } from "@/components/modules/home/utils/zonedTime";

/** Today by the company's clock, `YYYY-MM-DD` — the day the server's own rules about leave are measured from. */
export const useCompanyToday = (): string => {
  const { data } = useUserSettings();
  return isoDateInZone(new Date(), data?.companyTimeZone);
};
