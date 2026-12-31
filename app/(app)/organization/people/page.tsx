"use client";

import { AccessDenied } from "@/components/auth/AccessDenied";
import { Suspense } from "react";

import PeopleTableContainer from "@/components/modules/organization/components/PeopleTableContainer/PeopleTableContainer";
import { useAccess, useCanAccess } from "@/components/auth/useAccess";
import { OrganizationFrame } from "@/components/modules/organization/components/OrganizationFrame";
import { OrganizationUnavailable } from "@/components/modules/organization/components/OrganizationFrame/OrganizationUnavailable";

/** While access or the address is read: the frame and nothing under it yet, so the title never jumps. */
const waiting = <OrganizationFrame>{null}</OrganizationFrame>;

export default function OrganizationPeoplePage() {
  const { loading, unavailable } = useAccess();
  const canViewPeople = useCanAccess("PEOPLE.PROFILE", "VIEW");

  if (loading) return waiting;
  if (unavailable) return <OrganizationUnavailable/>;
  if (!canViewPeople) return <AccessDenied />;

  return (
    <Suspense fallback={waiting}>
      <PeopleTableContainer/>
    </Suspense>
  );
}
