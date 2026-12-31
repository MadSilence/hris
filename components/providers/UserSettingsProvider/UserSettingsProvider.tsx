"use client";

import * as React from "react";

import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { PersonalFormatContext, type PersonalFormat } from "@/components/providers/UserSettingsProvider/personalFormatContext";
import { dateStyleOf, readerDateStyle, setDisplayPreferences } from "@/lib/date";

/**
 * Hands the person's own date format, clock and week start to every formatter hook, and pushes their zone and date
 * style into `lib/date` for the plain functions no hook reaches. Until the settings arrive: the company's style,
 * the browser's zone.
 */
export const UserSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data } = useUserSettings();
  const { company } = useCompanyData();

  const timeZone = data?.timeZone ?? null;
  const companyTimeZone = data?.companyTimeZone ?? null;
  const dateFormat = data?.dateFormat ?? null;
  const timeFormat = data?.timeFormat ?? null;
  const weekStart = data?.weekStart ?? null;
  const personal = React.useMemo<PersonalFormat>(
    () => ({ dateFormat, timeFormat, weekStart }),
    [dateFormat, timeFormat, weekStart],
  );
  const dateStyle = readerDateStyle(dateStyleOf(company?.dateStyle), personal);

  React.useEffect(() => {
    setDisplayPreferences({ timeZone, companyTimeZone, dateStyle });
  }, [timeZone, companyTimeZone, dateStyle]);

  return <PersonalFormatContext.Provider value={personal}>{children}</PersonalFormatContext.Provider>;
};

export default UserSettingsProvider;
