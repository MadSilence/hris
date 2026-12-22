"use client";

import { PageGate } from "@/components/auth/PageGate";
import TeamsContainer from "@/components/modules/settings/modules/teams/TeamsContainer";

export default function TeamsPage() {
  return (
    <PageGate resource="ORG.TEAM" action="VIEW">
      <TeamsContainer />
    </PageGate>
  );
}
