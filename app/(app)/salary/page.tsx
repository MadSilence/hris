"use client";

import { Suspense } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { SalaryNoAccess, SalaryPageContainer } from "@/components/modules/salary/page";

/**
 * Everyone's pay (salary-page, SA6): the pay period and the salaries, for whoever holds the salary right. Without it
 * the item is not in the sidebar, and a link here says so (SL14).
 */
export default function SalaryPage() {
  return (
    <PageGate resource="PEOPLE.SALARY" fallback={<SalaryNoAccess/>}>
      <Suspense fallback={null}>
        <SalaryPageContainer/>
      </Suspense>
    </PageGate>
  );
}
