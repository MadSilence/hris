"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { PageGate } from "@/components/auth/PageGate";
import { ReportsCategoryPage, ReportsNoAccess } from "@/components/modules/reports/page";
import { categoryOfSlug } from "@/components/modules/reports/ready";

/** Every ready report of one category: "All {n} reports" from Overview. */
export default function ReportsCategoryRoute({ params }: { params: Promise<{ category: string }> }) {
  const category = categoryOfSlug(use(params).category);
  if (!category) notFound();
  return (
    <PageGate resource="REPORTS.REPORT" fallback={<ReportsNoAccess />}>
      <ReportsCategoryPage category={category} />
    </PageGate>
  );
}
