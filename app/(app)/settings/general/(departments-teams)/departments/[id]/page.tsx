"use client";

import { useParams } from "next/navigation";
import { PageGate } from "@/components/auth/PageGate";
import DepartmentPageContainer from "@/components/modules/settings/modules/departments/DepartmentPageContainer";

export default function DepartmentPage() {
  const params = useParams<{ id: string }>();
  return (
    <PageGate resource="ORG.DEPARTMENT" action="VIEW">
      <DepartmentPageContainer departmentId={params.id} />
    </PageGate>
  );
}
