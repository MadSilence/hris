"use client";

import { useMemo } from "react";
import { useOptionalCompanyData } from "@/components/providers/CompanyDataProvider/companyDataContext";
import { nonWorkingDayTest } from "@/lib/date";

/** Whether a day is outside the company's working week. */
export const useIsNonWorking = () => {
  const workingDays = useOptionalCompanyData()?.company?.workingDays;
  return useMemo(() => nonWorkingDayTest(workingDays), [workingDays]);
};
