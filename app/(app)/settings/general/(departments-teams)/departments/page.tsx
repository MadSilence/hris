"use client";

import { PageGate } from "@/components/auth/PageGate";
import DepartmentsContainer from "@/components/modules/settings/modules/departments/DepartmentsContainer";

export default function DepartmentsPage() {
  return (
    <PageGate resource="ORG.DEPARTMENT" action="VIEW">
      <DepartmentsContainer />
    </PageGate>
  );
}
