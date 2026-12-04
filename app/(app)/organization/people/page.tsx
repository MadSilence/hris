"use client";

import React, { Suspense } from "react";

import PeopleTableContainer from "@/components/modules/organization/components/PeopleTableContainer/PeopleTableContainer";
import { useAccess, useCanAccess } from "@/components/auth/useAccess";
import { OrganizationFrame } from "@/components/modules/organization/components/OrganizationFrame";
import { OrganizationNoAccess, OrganizationUnavailable } from "@/components/modules/organization/components/OrganizationFrame/OrganizationNoAccess";

/** While access or the address is read: the frame and nothing under it yet, so the title never jumps (H18). */
const waiting = <OrganizationFrame>{null}</OrganizationFrame>;

export default function OrganizationPeoplePage() {
  const { loading, unavailable } = useAccess();
  const canViewPeople = useCanAccess("PEOPLE.PROFILE", "VIEW");

  if (loading) return waiting;
  if (unavailable) return <OrganizationUnavailable/>;
  if (!canViewPeople) return <OrganizationNoAccess/>;

  return (
    <Suspense fallback={waiting}>
      <PeopleTableContainer/>
    </Suspense>
  );
}
