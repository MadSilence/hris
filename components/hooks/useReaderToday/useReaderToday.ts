"use client";

import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { dayIn } from "@/lib/date";

/** Today by the reader's own clock, else the company's, `YYYY-MM-DD`; drawn again once their settings arrive. */
export const useReaderToday = (): string => {
  const { data } = useUserSettings();
  return dayIn(new Date(), data?.timeZone ?? data?.companyTimeZone);
};
