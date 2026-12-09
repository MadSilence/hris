"use client";

import React from "react";
import { useParams } from "next/navigation";
import { PageGate } from "@/components/auth/PageGate";
import { AgentPage } from "@/components/modules/automations/agents";

/** One agent of Agents & flows: its feed and what it does. */
export default function AgentRoute() {
  const { id } = useParams<{ id: string }>();
  return (
    <PageGate resource="SETTINGS.AUTOMATIONS" action="VIEW">
      <AgentPage agentId={id} />
    </PageGate>
  );
}
