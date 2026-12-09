"use client";

import { AppearanceLoading } from "@/components/modules/settings/modules/general/companyAppearance/components/CompanyAppearanceSettingsContainer";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { useAppFrame } from "@/components/layout/AppFrame";

/** Appearance's own loading: the page's shape at once, not the shell's generic rows. */
export default function AppearanceRouteLoading() {
  const { company } = useCompanyData();
  useAppFrame("full");
  return <AppearanceLoading companyName={company?.name ?? ""} />;
}
