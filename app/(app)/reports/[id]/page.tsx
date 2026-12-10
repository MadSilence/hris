"use client";

import { use } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { ReportsNoAccess, ReportsOverview } from "@/components/modules/reports/page";
import { OpenReportOnLoad } from "@/components/modules/reports/window";

/** A report's own address: Reports with the report's window open over it. */
export default function ReportRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <PageGate resource="REPORTS.REPORT" fallback={<ReportsNoAccess />}>
      <ReportsOverview />
      <OpenReportOnLoad id={decodeURIComponent(id)} />
    </PageGate>
  );
}
