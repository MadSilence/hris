"use client";

import { PageGate } from "@/components/auth/PageGate";
import JobCatalogContainer from "@/components/modules/settings/modules/jobcatalog/JobCatalogContainer";

export default function JobCatalogPage() {
  return (
    <PageGate resource="JOBS.FAMILY" action="VIEW">
      <JobCatalogContainer />
    </PageGate>
  );
}
