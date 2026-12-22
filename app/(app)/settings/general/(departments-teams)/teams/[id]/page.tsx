"use client";

import { useParams } from "next/navigation";
import { PageGate } from "@/components/auth/PageGate";
import TeamPageContainer from "@/components/modules/settings/modules/teams/TeamPageContainer";

export default function TeamPage() {
  const params = useParams<{ id: string }>();
  return (
    <PageGate resource="ORG.TEAM" action="VIEW">
      <TeamPageContainer teamId={params.id} />
    </PageGate>
  );
}
