"use client";

import { useState } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { ReportsNoAccess, ReportsOverview } from "@/components/modules/reports/page";
import { NewReport, useCanMakeReports } from "@/components/modules/reports/editor";
import { useReportWindow } from "@/components/modules/reports/window";

/** Company → Reports: the ready reports by category, under the reader's own rights; New report for those who make them. */
export default function ReportsPage() {
  const canMake = useCanMakeReports();
  const [creating, setCreating] = useState(false);
  const reportWindow = useReportWindow();
  return (
    <PageGate resource="REPORTS.REPORT" fallback={<ReportsNoAccess />}>
      <ReportsOverview onNewReport={canMake ? () => setCreating(true) : undefined} />
      {canMake ? <NewReport open={creating} onOpenChange={setCreating} onSaved={(id) => reportWindow?.open(id)} /> : null}
    </PageGate>
  );
}
