"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { PageGate } from "@/components/auth/PageGate";
import { useCanAccess } from "@/components/auth/useAccess";
import OfficeContainer from "@/components/modules/settings/modules/office/components/OfficeContainer/OfficeContainer";

export default function OfficesPage() {
  const seesEntities = useCanAccess("ORG.LEGAL_ENTITY", "VIEW");
  return (
    <PageGate
      resource="ORG.OFFICE"
      action="VIEW"
      // The settings menu has one entry for both lists and opens it here.
      fallback={seesEntities ? <ToLegalEntities /> : <AccessDenied />}
    >
      <OfficeContainer />
    </PageGate>
  );
}

function ToLegalEntities() {
  const router = useRouter();
  useEffect(() => router.replace("/settings/general/legal-entities"), [router]);
  return null;
}
