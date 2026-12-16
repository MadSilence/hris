import { Suspense } from "react";
import { PageGate } from "@/components/auth/PageGate";
import { LifecyclePage } from "@/components/modules/lifecycle/page";

/** Sidebar › Lifecycle: the processes under way and the templates they start from. */
export default function ProcessesPage() {
  return (
    <PageGate resource="PEOPLE.LIFECYCLE_PROCESSES" action="VIEW">
      {/* The tab lives in the address; `useSearchParams` needs a Suspense boundary under the App Router. */}
      <Suspense fallback={null}>
        <LifecyclePage />
      </Suspense>
    </PageGate>
  );
}
