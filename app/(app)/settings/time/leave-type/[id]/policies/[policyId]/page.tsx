"use client";

import { useParams, useSearchParams } from "next/navigation";

import PolicyDetailContainer from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/PolicyDetailContainer";
import { PageGate } from "@/components/auth/PageGate";

export default function PolicyDetailPage() {
  const params = useParams();
  const tab = useSearchParams().get("tab") ?? undefined;

  return (
    <PageGate resource="PEOPLE.TIME_OFF_POLICIES" action="VIEW">
      <PolicyDetailContainer leaveTypeId={params.id as string} policyId={params.policyId as string} tab={tab} />
    </PageGate>
  );
}
