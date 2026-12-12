"use client";

import { use, useState } from "react";
import { notFound } from "next/navigation";
import { PageGate } from "@/components/auth/PageGate";
import { ReportsCategoryPage, ReportsNoAccess } from "@/components/modules/reports/page";
import { NewReport, useCanMakeReports } from "@/components/modules/reports/editor";
import { categoryOfSlug } from "@/components/modules/reports/ready";
import { useReportWindow } from "@/components/modules/reports/window";

/** Every ready report of one category: "All {n} reports" from Overview; New report for those who make them. */
export default function ReportsCategoryRoute({ params }: { params: Promise<{ category: string }> }) {
  const category = categoryOfSlug(use(params).category);
  const canMake = useCanMakeReports();
  const [creating, setCreating] = useState(false);
  const reportWindow = useReportWindow();
  if (!category) notFound();
  return (
    <PageGate resource="REPORTS.REPORT" fallback={<ReportsNoAccess />}>
      <ReportsCategoryPage category={category} onNewReport={canMake ? () => setCreating(true) : undefined} />
      {canMake ? <NewReport open={creating} onOpenChange={setCreating} onSaved={(id) => reportWindow?.open(id)} /> : null}
    </PageGate>
  );
}
