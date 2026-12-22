"use client";

import { useParams } from "next/navigation";
import { PageGate } from "@/components/auth/PageGate";
import RolePageContainer from "@/components/modules/settings/modules/jobcatalog/RolePageContainer";

export default function JobRolePage() {
  const params = useParams<{ id: string }>();
  return (
    <PageGate resource="JOBS.TITLE" action="VIEW">
      <RolePageContainer key={params.id} roleId={params.id} />
    </PageGate>
  );
}
