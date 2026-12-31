"use client";

import { AccessDenied } from "@/components/auth/AccessDenied";
import { Suspense } from "react";

import OrgChartContainer from "@/components/modules/organization/orgChart/OrgChartContainer";
import { useAccess, useCanAccess } from "@/components/auth/useAccess";
import { OrganizationUnavailable } from "@/components/modules/organization/components/OrganizationFrame/OrganizationUnavailable";

export default function OrganizationChartPage() {
  const { loading, unavailable } = useAccess();
  const canViewPeople = useCanAccess("PEOPLE.PROFILE", "VIEW");

  if (loading) return null;
  if (unavailable) return <OrganizationUnavailable/>;
  if (!canViewPeople) return <AccessDenied />;

  // The container reads `?person=`; a static route must keep useSearchParams under a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <OrgChartContainer/>
    </Suspense>
  );
}
