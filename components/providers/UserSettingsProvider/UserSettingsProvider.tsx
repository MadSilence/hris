"use client";

import * as React from "react";

import { useUserSettings } from "@/components/modules/firstRun/hooks";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { dateStyleOf, setDisplayPreferences } from "@/lib/date";

/**
 * Pushes the person's zone and the company's date order into `lib/date` (renders nothing): `formatDisplayDate` is
 * called from plain functions no hook reaches. Until it arrives: European order, the browser's zone.
 */
export const UserSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data } = useUserSettings();
  const { company } = useCompanyData();

  const timeZone = data?.timeZone ?? null;
  const dateStyle = dateStyleOf(company?.dateStyle);

  React.useEffect(() => {
    setDisplayPreferences({ timeZone, dateStyle });
  }, [timeZone, dateStyle]);

  return <>{children}</>;
};

export default UserSettingsProvider;
