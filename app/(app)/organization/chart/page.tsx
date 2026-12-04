"use client";

import React, { Suspense } from "react";

import OrgChartContainer from "@/components/modules/organization/orgChart/OrgChartContainer";
import { useAccess, useCanAccess } from "@/components/auth/useAccess";
import { OrganizationFrame } from "@/components/modules/organization/components/OrganizationFrame";
import { OrganizationNoAccess, OrganizationUnavailable } from "@/components/modules/organization/components/OrganizationFrame/OrganizationNoAccess";

export default function OrganizationChartPage() {
  const { loading, unavailable } = useAccess();
  const canViewPeople = useCanAccess("PEOPLE.PROFILE", "VIEW");

  if (loading) return null;
  if (unavailable) return <OrganizationUnavailable/>;
  if (!canViewPeople) return <OrganizationNoAccess/>;

  // The container reads `?person=`; a static route must keep useSearchParams under a Suspense boundary.
  return (
    <OrganizationFrame>
      <div className="mt-9 flex min-h-0 flex-1 flex-col">
        <Suspense fallback={null}>
          <OrgChartContainer/>
        </Suspense>
      </div>
    </OrganizationFrame>
  );
}
